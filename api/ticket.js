const tls = require('tls');
const net = require('net');

// 极简 SMTP 客户端：不依赖任何第三方包，只用 Node 内置 tls
function createSession(socket) {
  let buf = '';
  let waiters = [];
  let err = null;

  socket.setEncoding('utf8');
  socket.on('data', (chunk) => {
    buf += chunk;
    // 收集完整响应：以 "250 xxx" 这类带空格的行结束（多行响应中间行为 "250-xxx"）
    let m;
    while ((m = buf.match(/^([\s\S]*?)(\d{3}) (.*\r?\n)/))) {
      const head = m[1];
      const code = Number(m[2]);
      const rest = m[3];
      buf = buf.slice(m[0].length);
      const lines = (head + code + ' ' + rest).split(/\r?\n/).filter(Boolean);
      const w = waiters.shift();
      if (w) w.resolve({ code, lines, text: lines.join('\n') });
    }
  });
  socket.on('error', (e) => {
    err = e;
    const w = waiters.shift();
    if (w) w.reject(e);
  });

  return {
    expect(timeout = 15000) {
      return new Promise((resolve, reject) => {
        if (err) return reject(err);
        waiters.push({ resolve, reject });
        setTimeout(() => reject(new Error('smtp timeout')), timeout);
      });
    },
    cmd(line) {
      socket.write(line + '\r\n');
      return this.expect();
    },
    raw(text) {
      socket.write(text);
    },
  };
}

function b64(s) {
  return Buffer.from(s, 'utf8').toString('base64');
}

async function sendMail({ host, port, user, pass, from, to, subject, text }) {
  const useStartTLS = Number(port) === 587;
  let socket;
  if (useStartTLS) {
    socket = net.connect({ host, port });
    await new Promise((res, rej) => {
      socket.once('connect', res);
      socket.once('error', rej);
    });
  } else {
    socket = tls.connect({ host, port, servername: host, rejectUnauthorized: true });
    await new Promise((res, rej) => {
      socket.once('secureConnect', res);
      socket.once('error', rej);
    });
  }

  let s = createSession(socket);
  const greet = await s.expect();
  if (greet.code !== 220) throw new Error('greet ' + greet.text);

  let r = await s.cmd('EHLO yunxi-site');
  if (r.code !== 250) throw new Error('ehlo ' + r.text);

  if (useStartTLS) {
    r = await s.cmd('STARTTLS');
    if (r.code !== 220) throw new Error('starttls ' + r.text);
    socket = tls.connect({ socket, servername: host, rejectUnauthorized: true });
    await new Promise((res, rej) => {
      socket.once('secureConnect', res);
      socket.once('error', rej);
    });
    s = createSession(socket);
    r = await s.cmd('EHLO yunxi-site');
    if (r.code !== 250) throw new Error('ehlo2 ' + r.text);
  }

  r = await s.cmd('AUTH LOGIN');
  if (r.code !== 334) throw new Error('auth ' + r.text);
  r = await s.cmd(b64(user));
  if (r.code !== 334) throw new Error('user ' + r.text);
  r = await s.cmd(b64(pass));
  if (r.code !== 235) throw new Error('pass ' + r.text);

  r = await s.cmd(`MAIL FROM:<${from}>`);
  if (r.code !== 250) throw new Error('mail from ' + r.text);
  r = await s.cmd(`RCPT TO:<${to}>`);
  if (r.code !== 250 && r.code !== 251) throw new Error('rcpt ' + r.text);

  r = await s.cmd('DATA');
  if (r.code !== 354) throw new Error('data ' + r.text);

  const body = [
    `From: 云喜互联工单 <${from}>`,
    `To: <${to}>`,
    `Subject: =?UTF-8?B?${b64(subject)}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(text).replace(/(.{76})/g, '$1\r\n'),
    '.',
    '',
  ].join('\r\n');

  s.raw(body);
  r = await s.expect(20000);
  if (r.code !== 250) throw new Error('end ' + r.text);

  try {
    socket.write('QUIT\r\n');
    socket.end();
  } catch (e) {}
}

// 免费通道：FormSubmit 中转投递（无需服务器、无需授权码，首次会发激活邮件）
async function sendViaRelay({ to, subject, text }) {
  const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(to), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: 'https://jkhy.cc.cd',
      Referer: 'https://jkhy.cc.cd/tickets.html',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept-Language': 'zh-CN,zh;q=0.9',
    },
    body: JSON.stringify({
      _subject: subject,
      _template: 'box',
      _captcha: 'false',
      '工单内容': text,
    }),
  });
  const body = await r.text();
  if (/Activation/i.test(body)) {
    const err = new Error('通道待激活');
    err.code = 'NEED_ACTIVATION';
    throw err;
  }
  if (!r.ok || /"success"\s*:\s*"false"/i.test(body)) {
    throw new Error('relay ' + r.status + ' ' + body.slice(0, 200));
  }
  return body;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: '仅支持 POST' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body || '{}');
    } catch (e) {
      body = {};
    }
  }
  body = body || {};

  const clean = (v, max) => String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').trim().slice(0, max);
  const name = clean(body.name, 40);
  const way = clean(body.way, 60);
  const topic = clean(body.topic, 80);
  const detail = String(body.detail == null ? '' : body.detail).trim().slice(0, 2000);
  const trap = clean(body.website, 40);

  if (trap) {
    res.status(200).json({ ok: true, no: 'YX' + Date.now().toString().slice(-8) });
    return;
  }
  if (name.length < 1 || way.length < 3 || detail.length < 5) {
    res.status(400).json({ ok: false, error: '请把称呼、联系方式、问题描述填完整' });
    return;
  }

  const user = process.env.TICKET_SMTP_USER || 'tieniys@outlook.com';
  const pass = process.env.TICKET_SMTP_PASS || '';
  const to = process.env.TICKET_MAIL_TO || 'tieniys@outlook.com';
  const host = process.env.TICKET_SMTP_HOST || 'smtp-mail.outlook.com';
  const port = Number(process.env.TICKET_SMTP_PORT || 587);

  const relayTo = process.env.TICKET_MAIL_TO || 'tieniys@outlook.com';

  const no = 'YX' + Date.now().toString().slice(-8);
  const text = [
    `工单号：${no}`,
    `提交时间：${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}`,
    `称呼：${name}`,
    `联系方式：${way}`,
    `问题类型：${topic || '未填'}`,
    '',
    '问题描述：',
    detail,
    '',
    `来源：${clean(body.page, 120) || '站点工单页'}`,
  ].join('\n');

  const subject = `【云喜互联工单】${topic || '新工单'} ${no}`;

  try {
    if (user && pass) {
      await sendMail({
        host,
        port,
        user,
        pass,
        from: process.env.TICKET_MAIL_FROM || user,
        to,
        subject,
        text,
      });
    } else {
      await sendViaRelay({ to: relayTo, subject, text });
    }
    res.status(200).json({ ok: true, no });
  } catch (e) {
    console.error('ticket send failed', e && e.message);
    if (e && e.code === 'NEED_ACTIVATION') {
      res.status(503).json({ ok: false, error: '工单通道待激活，请在收件邮箱点击激活邮件后重试' });
      return;
    }
    res.status(500).json({ ok: false, error: '提交失败，请稍后再试' });
  }
};