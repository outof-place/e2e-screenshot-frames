// Three sites: the app on localhost:4801, a widget on 127.0.0.1:4802 and a widget inside that one on [::1]:4803.
// With site isolation each of them renders in a process of its own.
import http from "node:http";

const page = (body) => `<!doctype html><html><body>${body}</body></html>`;

http
  .createServer((req, res) => {
    res.setHeader("content-type", "text/html");
    const { pathname } = new URL(req.url, "http://app");
    if (pathname === "/busy-widget") {
      return res.end(page(`<h1>App</h1><iframe src="http://127.0.0.1:4802/busy" width="300" height="150"></iframe>`));
    }
    if (pathname === "/nested-widget") {
      return res.end(page(`<h1>App</h1><iframe src="http://127.0.0.1:4802/outer" width="400" height="200"></iframe><a href="/next">Next</a>`));
    }
    if (pathname === "/next") return res.end(page(`<h1>Next</h1>`));
    res.end(page(`<h1>App</h1>`));
  })
  .listen(4801);

http
  .createServer((req, res) => {
    res.setHeader("content-type", "text/html");
    // A widget whose script keeps its frame busy for 6 s, as a heavy third-party script can.
    if (req.url === "/busy") {
      return res.end(page(`<p>widget</p><script>setTimeout(() => { const end = Date.now() + 6000; while (Date.now() < end) {} }, 800)</script>`));
    }
    if (req.url === "/outer") return res.end(page(`<p>outer widget</p><iframe src="http://[::1]:4803/" width="200" height="80"></iframe>`));
    res.end(page(`<p>widget</p>`));
  })
  .listen(4802, "127.0.0.1");

http
  .createServer((req, res) => {
    res.setHeader("content-type", "text/html");
    res.end(page(`<p>inner widget</p>`));
  })
  .listen(4803, "::1");
