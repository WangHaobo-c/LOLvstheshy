import os
import gzip
import subprocess
import numpy as np
from PIL import Image, ImageDraw

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS_DIR = os.path.join(PROJECT_DIR, "assets")
BUILD_TMP = os.path.join(PROJECT_DIR, ".build_tmp")
os.makedirs(BUILD_TMP, exist_ok=True)

CSC_PATH = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
OUT_EXE = os.path.join(PROJECT_DIR, "全英雄大战姜丝.exe")
ICO_PATH = os.path.join(BUILD_TMP, "app.ico")
GZ_HTML_PATH = os.path.join(BUILD_TMP, "game_bundle.html.gz")
CS_PATH = os.path.join(BUILD_TMP, "Launcher.cs")

# 1. Generate High-DPI Hextech Worlds Championship .ico (256, 64, 48, 32, 16)
def build_ico():
    S = 256
    icon = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    yy, xx = np.mgrid[0:S, 0:S]
    dist = np.sqrt(((xx - S*0.5)/(S*0.48))**2 + ((yy - S*0.46)/(S*0.48))**2)
    glow = np.clip(1.0 - dist, 0.0, 1.0) ** 1.35

    bg_np = np.zeros((S, S, 4), dtype=np.uint8)
    bg_np[:, :, 0] = np.clip(7 + glow * 16, 0, 255).astype(np.uint8)
    bg_np[:, :, 1] = np.clip(14 + glow * 64, 0, 255).astype(np.uint8)
    bg_np[:, :, 2] = np.clip(28 + glow * 135, 0, 255).astype(np.uint8)
    bg_np[:, :, 3] = 255

    c = 34
    oct_poly = [
        (c, 8), (S - c, 8), (S - 8, c), (S - 8, S - c),
        (S - c, S - 8), (c, S - 8), (8, S - c), (8, c)
    ]
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).polygon(oct_poly, fill=255)
    bg_img = Image.fromarray(bg_np)
    bg_img.putalpha(mask)
    icon.alpha_composite(bg_img)

    # Paste crisp Worlds Mark centered inside Hextech shield
    mark = Image.open(os.path.join(ASSETS_DIR, "worlds_mark.png")).convert("RGBA")
    mark.thumbnail((176, 182), Image.Resampling.LANCZOS)
    icon.alpha_composite(mark, ((S - mark.width)//2, (S - mark.height)//2 + 2))

    # Brushed Gold Double Border
    d = ImageDraw.Draw(icon)
    c2 = 38
    inner_poly = [
        (c2, 16), (S - c2, 16), (S - 16, c2), (S - 16, S - c2),
        (S - c2, S - 16), (c2, S - 16), (16, S - c2), (16, c2)
    ]
    d.polygon(inner_poly, outline=(128, 98, 46, 210), width=3)
    d.polygon(oct_poly, outline=(216, 186, 124, 255), width=7)
    d.polygon([(S//2, 2), (S//2 + 12, 12), (S//2, 22), (S//2 - 12, 12)], fill=(245, 236, 216, 255))

    icon.save(ICO_PATH, format="ICO", sizes=[(256, 256), (64, 64), (48, 48), (32, 32), (16, 16)])
    # Also save a copy in project root so user can see/use it if desired
    icon.save(os.path.join(ASSETS_DIR, "app_icon_preview.png"))
    print("Generated app.ico:", os.path.getsize(ICO_PATH) // 1024, "KB")

# 2. Bundle HTML + CSS + Assets + JS into a single GZipped resource
def build_single_html_gz():
    with open(os.path.join(PROJECT_DIR, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()
    with open(os.path.join(PROJECT_DIR, "style.css"), "r", encoding="utf-8") as f:
        css = f.read()
    with open(os.path.join(PROJECT_DIR, "assets_bundle.js"), "r", encoding="utf-8") as f:
        assets_js = f.read()
    with open(os.path.join(PROJECT_DIR, "game.js"), "r", encoding="utf-8") as f:
        game_js = f.read()

    # Inline CSS and JS cleanly
    html = html.replace('<link rel="stylesheet" href="style.css" />', f"<style>\n{css}\n</style>")
    html = html.replace('<script src="assets_bundle.js"></script>', f"<script>\n{assets_js}\n</script>")
    html = html.replace('<script src="game.js"></script>', f"<script>\n{game_js}\n</script>")

    raw_bytes = html.encode("utf-8")
    with gzip.open(GZ_HTML_PATH, "wb", compresslevel=9) as gz:
        gz.write(raw_bytes)
    print(f"Bundled HTML: {len(raw_bytes)//1024} KB -> GZip: {os.path.getsize(GZ_HTML_PATH)//1024} KB")

# 3. Write Native C# WinExe Launcher with Embedded Loopback Server
CS_SOURCE = r"""
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("全英雄大战姜丝")]
[assembly: AssemblyDescription("全英雄大战姜丝 - Worlds Special Edition")]
[assembly: AssemblyProduct("全英雄大战姜丝")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace AllHeroesVsJiangsi
{
    static class Program
    {
        [DllImport("user32.dll")]
        private static extern bool SetProcessDPIAware();

        private static byte[] _htmlBytes;
        private static byte[] _icoBytes;
        private static byte[] _titleMp4Bytes;
        private static volatile bool _pageServed = false;
        private static long _lastPingTicks = DateTime.UtcNow.Ticks;
        private static volatile bool _shuttingDown = false;

        [STAThread]
        static void Main()
        {
            try { SetProcessDPIAware(); } catch { }

            // Ensure single instance per launch or clean isolation
            _htmlBytes = LoadGzipResource("GameHtmlGz");
            _icoBytes = LoadRawResource("AppIco");
            _titleMp4Bytes = LoadRawResource("TitleBgMp4");

            TcpListener listener = new TcpListener(IPAddress.Loopback, 0);
            listener.Start();
            int port = ((IPEndPoint)listener.LocalEndpoint).Port;
            string url = "http://127.0.0.1:" + port + "/";

            Thread serverThread = new Thread(() => AcceptLoop(listener));
            serverThread.IsBackground = true;
            serverThread.Start();

            Process browserProc = LaunchAppWindow(url);

            // Lifecycle watchdog: exit cleanly when window closes or /quit fires
            DateTime startUtc = DateTime.UtcNow;
            while (!_shuttingDown)
            {
                Thread.Sleep(500);

                if (browserProc != null)
                {
                    try
                    {
                        if (browserProc.HasExited && _pageServed)
                        {
                            // Wait briefly in case browser handed off, verify via ping timeout
                            double sincePing = (DateTime.UtcNow - new DateTime(Interlocked.Read(ref _lastPingTicks))).TotalSeconds;
                            if (sincePing > 4.5) break;
                        }
                    }
                    catch { }
                }

                if (_pageServed)
                {
                    double idleSec = (DateTime.UtcNow - new DateTime(Interlocked.Read(ref _lastPingTicks))).TotalSeconds;
                    if (idleSec > 12.0) break;
                }
                else if ((DateTime.UtcNow - startUtc).TotalSeconds > 45.0)
                {
                    break;
                }
            }

            try { listener.Stop(); } catch { }
        }

        private static void AcceptLoop(TcpListener listener)
        {
            while (!_shuttingDown)
            {
                try
                {
                    TcpClient client = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
                }
                catch
                {
                    break;
                }
            }
        }

        private static void HandleClient(TcpClient client)
        {
            using (client)
            {
                try
                {
                    client.ReceiveTimeout = 4000;
                    client.SendTimeout = 8000;
                    using (NetworkStream ns = client.GetStream())
                    {
                        byte[] buf = new byte[4096];
                        int read = ns.Read(buf, 0, buf.Length);
                        if (read <= 0) return;
                        string req = Encoding.ASCII.GetString(buf, 0, read);
                        int firstSpace = req.IndexOf(' ');
                        int secondSpace = firstSpace > 0 ? req.IndexOf(' ', firstSpace + 1) : -1;
                        string path = (firstSpace > 0 && secondSpace > firstSpace)
                            ? req.Substring(firstSpace + 1, secondSpace - firstSpace - 1)
                            : "/";

                        Interlocked.Exchange(ref _lastPingTicks, DateTime.UtcNow.Ticks);

                        if (path.StartsWith("/quit"))
                        {
                            WriteResponse(ns, "204 No Content", "text/plain", new byte[0]);
                            _shuttingDown = true;
                            return;
                        }
                        if (path.StartsWith("/ping"))
                        {
                            WriteResponse(ns, "204 No Content", "text/plain", new byte[0]);
                            return;
                        }
                        if (path.StartsWith("/favicon.ico") && _icoBytes != null)
                        {
                            WriteResponse(ns, "200 OK", "image/x-icon", _icoBytes);
                            return;
                        }
                        if (path.StartsWith("/assets/title_bg.mp4") && _titleMp4Bytes != null)
                        {
                            WriteRangeResponse(ns, req, "video/mp4", _titleMp4Bytes);
                            return;
                        }

                        _pageServed = true;
                        WriteResponse(ns, "200 OK", "text/html; charset=utf-8", _htmlBytes);
                    }
                }
                catch { }
            }
        }

        private static void WriteRangeResponse(NetworkStream ns, string req, string contentType, byte[] data)
        {
            int total = data.Length;
            int start = 0;
            int end = total - 1;
            bool isPartial = false;

            foreach (string line in req.Split(new[] { "\r\n" }, StringSplitOptions.None))
            {
                if (line.StartsWith("Range:", StringComparison.OrdinalIgnoreCase))
                {
                    int eq = line.IndexOf("bytes=");
                    if (eq >= 0)
                    {
                        string[] parts = line.Substring(eq + 6).Trim().Split('-');
                        int sVal, eVal;
                        if (parts.Length >= 1 && int.TryParse(parts[0], out sVal)) start = Math.Max(0, Math.Min(total - 1, sVal));
                        if (parts.Length >= 2 && int.TryParse(parts[1], out eVal)) end = Math.Max(start, Math.Min(total - 1, eVal));
                        isPartial = true;
                    }
                    break;
                }
            }

            int len = end - start + 1;
            string status = isPartial ? "206 Partial Content" : "200 OK";
            string header =
                "HTTP/1.1 " + status + "\r\n" +
                "Content-Type: " + contentType + "\r\n" +
                "Accept-Ranges: bytes\r\n" +
                (isPartial ? ("Content-Range: bytes " + start + "-" + end + "/" + total + "\r\n") : "") +
                "Content-Length: " + len + "\r\n" +
                "Cache-Control: public, max-age=3600\r\n" +
                "Connection: close\r\n\r\n";
            byte[] hBytes = Encoding.ASCII.GetBytes(header);
            ns.Write(hBytes, 0, hBytes.Length);
            if (len > 0)
            {
                ns.Write(data, start, len);
            }
            ns.Flush();
        }

        private static void WriteResponse(NetworkStream ns, string status, string contentType, byte[] body)
        {
            string header =
                "HTTP/1.1 " + status + "\r\n" +
                "Content-Type: " + contentType + "\r\n" +
                "Content-Length: " + body.Length + "\r\n" +
                "Cache-Control: no-store\r\n" +
                "Connection: close\r\n\r\n";
            byte[] hBytes = Encoding.ASCII.GetBytes(header);
            ns.Write(hBytes, 0, hBytes.Length);
            if (body.Length > 0)
            {
                ns.Write(body, 0, body.Length);
            }
            ns.Flush();
        }

        private static Process LaunchAppWindow(string url)
        {
            Rectangle work = Screen.PrimaryScreen.WorkingArea;
            int targetW = Math.Min(1392, (int)(work.Width * 0.90));
            int targetH = (int)(targetW * (726.0 / 1376.0)) + 38;
            if (targetH > (int)(work.Height * 0.92))
            {
                targetH = (int)(work.Height * 0.92);
                targetW = (int)((targetH - 38) * (1376.0 / 726.0));
            }
            int posX = work.Left + Math.Max(0, (work.Width - targetW) / 2);
            int posY = work.Top + Math.Max(0, (work.Height - targetH) / 2);

            string browserExe = FindChromiumBrowser();
            if (!string.IsNullOrEmpty(browserExe))
            {
                string profileDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "AllHeroesVsJiangsi",
                    "WindowProfile"
                );
                try { Directory.CreateDirectory(profileDir); } catch { }

                string args = string.Format(
                    "--app=\"{0}\" --user-data-dir=\"{1}\" --window-size={2},{3} --window-position={4},{5} " +
                    "--no-first-run --no-default-browser-check --disable-extensions --disable-sync " +
                    "--disable-features=msEdgeSidebarV2,Translate --autoplay-policy=no-user-gesture-required",
                    url, profileDir, targetW, targetH, posX, posY
                );

                ProcessStartInfo psi = new ProcessStartInfo(browserExe, args);
                psi.UseShellExecute = false;
                return Process.Start(psi);
            }

            // Fallback to default OS browser if neither Edge nor Chrome found
            return Process.Start(url);
        }

        private static string FindChromiumBrowser()
        {
            string[] candidates = new string[]
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
                GetAppPathFromRegistry("msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe"),
                GetAppPathFromRegistry("chrome.exe")
            };
            foreach (string p in candidates)
            {
                if (!string.IsNullOrEmpty(p) && File.Exists(p)) return p;
            }
            return null;
        }

        private static string GetAppPathFromRegistry(string exeName)
        {
            try
            {
                using (RegistryKey k = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exeName))
                {
                    if (k != null)
                    {
                        object v = k.GetValue("");
                        if (v != null) return v.ToString();
                    }
                }
            }
            catch { }
            return null;
        }

        private static byte[] LoadGzipResource(string name)
        {
            using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
            using (GZipStream gz = new GZipStream(s, CompressionMode.Decompress))
            using (MemoryStream ms = new MemoryStream())
            {
                gz.CopyTo(ms);
                return ms.ToArray();
            }
        }

        private static byte[] LoadRawResource(string name)
        {
            using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
            {
                if (s == null) return null;
                using (MemoryStream ms = new MemoryStream())
                {
                    s.CopyTo(ms);
                    return ms.ToArray();
                }
            }
        }
    }
}
"""

def compile_exe():
    with open(CS_PATH, "w", encoding="utf-8-sig") as f:
        f.write(CS_SOURCE)

    title_mp4 = os.path.join(ASSETS_DIR, "title_bg.mp4")
    cmd = [
        CSC_PATH,
        "/nologo",
        "/optimize+",
        "/target:winexe",
        f"/win32icon:{ICO_PATH}",
        f"/resource:{GZ_HTML_PATH},GameHtmlGz",
        f"/resource:{ICO_PATH},AppIco",
        f"/out:{OUT_EXE}",
        "/r:System.dll",
        "/r:System.Drawing.dll",
        "/r:System.Windows.Forms.dll",
        CS_PATH
    ]
    if os.path.exists(title_mp4):
        cmd.insert(7, f"/resource:{title_mp4},TitleBgMp4")
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("CSC ERROR:\n", res.stdout, res.stderr)
        raise SystemExit(res.returncode)
    print(f"SUCCESS! Built standalone EXE: {OUT_EXE} ({os.path.getsize(OUT_EXE)//1024} KB)")

if __name__ == "__main__":
    build_ico()
    build_single_html_gz()
    compile_exe()
