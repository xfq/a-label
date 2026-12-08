const byId = id => document.getElementById(id);
const source = byId('source');
const result = byId('result');
let decoding = false;

function convert(input, decode) {
  const domain = input.trim().replace(/[。．｡]/g, '.');
  const trailingDot = domain.endsWith('.');
  const labels = (trailingDot ? domain.slice(0, -1) : domain).split('.');
  const asciiLabels = labels.map(label => {
    if (!label || /[\s/%:@?#\\]/.test(label) || (decode && /[^\x00-\x7f]/.test(label))) throw Error();
    // A suffix keeps numeric labels out of the URL parser's IPv4 branch.
    const ascii = new URL('http://' + label + '.invalid').hostname.slice(0, -8);
    if (!/^[a-z0-9-]{1,63}$/.test(ascii) || /^-|-$/.test(ascii)) throw Error();
    if (ascii.slice(2, 4) === '--' && !ascii.startsWith('xn--')) throw Error();
    if (ascii.startsWith('xn--')) {
      const unicode = punycode.toUnicode(ascii);
      if (!/[^\x00-\x7f]/.test(unicode) || punycode.toASCII(unicode) !== ascii) throw Error();
    }
    return ascii;
  });
  const ascii = asciiLabels.join('.');
  if (ascii.length > 253) throw Error();
  return (decode ? punycode.toUnicode(ascii) : ascii) + (trailingDot ? '.' : '');
}

function render() {
  byId('inputLabel').textContent = decoding ? 'A-label 输入' : 'U-label 输入';
  byId('outputLabel').textContent = decoding ? 'U-label 结果' : 'A-label 结果';
  byId('encode').setAttribute('aria-pressed', !decoding);
  byId('decode').setAttribute('aria-pressed', decoding);
  try {
    result.value = source.value.trim() ? convert(source.value, decoding) : '';
    byId('status').textContent = result.value ? '✓ 已转换' : '等待输入';
  } catch {
    result.value = '';
    byId('status').textContent = decoding ? '请输入有效的 ASCII 域名' : '请输入有效域名，例如 例子.中国';
  }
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
