const byId = id => document.getElementById(id);
const source = byId('source');
const result = byId('result');
let decoding = false;

class DomainError extends Error {}

function convert(input, decode) {
  const domain = input.trim().replace(/[。．｡]/g, '.');
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(domain)) {
    let hostname;
    try {
      hostname = new URL(domain).hostname;
    } catch {
      throw new DomainError('请只输入域名，去掉协议、端口和路径。');
    }
    if (!hostname) throw new DomainError('网址中缺少域名。');
    throw new DomainError('请只输入域名，例如 ' + (decode ? hostname : punycode.toUnicode(hostname)) + '。');
  }
  const trailingDot = domain.endsWith('.');
  const labels = (trailingDot ? domain.slice(0, -1) : domain).split('.');
  const asciiLabels = labels.map((label, index) => {
    if (!label) throw new DomainError(index ? '两个点之间缺少标签，请去掉多余的点或补全域名。' : '域名开头缺少标签，请去掉开头的点或补全域名。');
    const part = '第 ' + (index + 1) + ' 个标签';
    if (/\s/.test(label)) throw new DomainError(part + '含有空白，请去掉空格或换行。');
    if (/[/%:@?#\\]/.test(label)) throw new DomainError('请只输入域名，去掉路径、端口或其他网址符号。');
    if (decode && /[^\x00-\x7f]/.test(label)) throw new DomainError(part + '含有非 ASCII 字符，请切换转换方向或输入 ASCII 域名。');
    if (label.toLowerCase() === 'xn--') throw new DomainError(part + '在 xn-- 后缺少编码，请补全标签。');
    let ascii;
    try {
      // A suffix keeps numeric labels out of the URL parser's IPv4 branch.
      ascii = new URL('http://' + label + '.invalid').hostname.slice(0, -8);
    } catch {
      throw new DomainError(part + (/^xn--/i.test(label) ? '的 xn-- 编码无效，请检查拼写。' : '无法转换，请检查字符或拼写。'));
    }
    if (ascii.length > 63) throw new DomainError(part + '转成 ASCII 后超过 63 个字符，请缩短这个标签。');
    if (!/^[a-z0-9-]+$/.test(ascii)) throw new DomainError(part + '转成 ASCII 后只能包含字母、数字和连字符。');
    if (/^-|-$/.test(ascii)) throw new DomainError(part + '的开头或结尾有连字符，请移除。');
    if (ascii.slice(2, 4) === '--' && !ascii.startsWith('xn--')) throw new DomainError(part + '的第 3、4 个字符不能同时为连字符，请检查拼写。');
    if (ascii.startsWith('xn--')) {
      const unicode = punycode.toUnicode(ascii);
      if (!/[^\x00-\x7f]/.test(unicode) || punycode.toASCII(unicode) !== ascii) throw new DomainError(part + '的 xn-- 编码无效，请检查拼写。');
    }
    return ascii;
  });
  const ascii = asciiLabels.join('.');
  if (ascii.length > 253) throw new DomainError('域名转成 ASCII 后超过 253 个字符，请缩短域名。');
  return (decode ? punycode.toUnicode(ascii) : ascii) + (trailingDot ? '.' : '');
}

function render() {
  byId('inputLabel').textContent = decoding ? 'A-label 输入' : 'U-label 输入';
  byId('outputLabel').textContent = decoding ? 'U-label 结果' : 'A-label 结果';
  byId('encode').setAttribute('aria-pressed', !decoding);
  byId('decode').setAttribute('aria-pressed', decoding);
  let message = '';
  try {
    result.value = source.value.trim() ? convert(source.value, decoding) : '';
    byId('status').textContent = result.value ? '✓ 已转换' : '等待输入';
  } catch (error) {
    result.value = '';
    byId('status').textContent = '';
    message = error instanceof DomainError ? error.message : '无法转换，请检查域名拼写。';
  }
  source.setAttribute('aria-invalid', String(Boolean(message)));
  const feedback = byId('inputError');
  if (feedback.textContent !== message) feedback.textContent = message;
  byId('copy').disabled = !result.value;
}

function switchDirection(decode) {
  if (decoding === decode) return;
  source.value = result.value || source.value;
  decoding = decode;
  render();
}

source.oninput = render;
byId('encode').onclick = () => switchDirection(false);
byId('decode').onclick = () => switchDirection(true);
byId('clear').onclick = () => {
  source.value = '';
  render();
  source.focus();
};
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(result.value);
    byId('status').textContent = '✓ 已复制';
  } catch {
    result.select();
    byId('status').textContent = '已选中，请使用系统复制快捷键';
  }
};
document.querySelectorAll('.examples button').forEach(button => {
  button.onclick = () => {
    source.value = decoding ? convert(button.textContent, false) : button.textContent;
    render();
  };
});
render();
