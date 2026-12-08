# DomainKit 域名转换器

在 U-label 与 A-label 域名之间转换。例如，`bücher.de` 中的 `bücher` 是 U-label，对应的 A-label 是 `xn--bcher-kva`，完整的 ASCII 域名为 `xn--bcher-kva.de`。

## 本地使用

用浏览器打开仓库中的 [index.html](index.html) 即可使用，无需安装依赖或构建。输入的域名只在浏览器本地处理。

请输入域名本身，例如 `例子.中国`。协议、端口和路径会触发错误提示。工具接受中文句号等点号变体，并保留域名末尾的点。

## 第三方许可

仓库内附的 [Punycode.js](vendor/punycode.js) 使用 [MIT 许可证](vendor/LICENSE-MIT.txt)。
