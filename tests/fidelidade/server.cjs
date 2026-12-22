const fs = require("fs"),
  path = require("path");
const { createServer } = require("http");
function server(dir) {
  return createServer((req, res) => {
    let u = new URL(req.url, "http://localhost"),
      file = path.resolve(dir, "." + decodeURIComponent(u.pathname));
    if (
      !file.startsWith(path.resolve(dir) + "/") ||
      !fs.existsSync(file) ||
      fs.statSync(file).isDirectory()
    ) {
      res.writeHead(404);
      return res.end();
    }
    res.setHeader(
      "Content-Type",
      ({
        ".js": "text/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".json": "application/json",
        ".txt": "text/plain",
      }[path.extname(file)] || "application/octet-stream") + "; charset=utf-8",
    );
    fs.createReadStream(file).pipe(res);
  });
}
module.exports = server;
