using System;
using System.IO;
using System.Text;
using System.Linq;
using System.Threading;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[ComVisible(true), ClassInterface(ClassInterfaceType.AutoDual)]
public class Vault {
    readonly string folder;
    public Vault(string root) { folder = root; Directory.CreateDirectory(root); }
    string PathFor(string key) {
        if (!System.Text.RegularExpressions.Regex.IsMatch(key, @"\Adayridge-(profiles|(watch-)?v1(-[a-f0-9-]{36})?)\z")) throw new ArgumentException();
        return Path.Combine(folder, key + ".json");
    }
    public string Read(string key) {
        string path = PathFor(key);
        try { return File.ReadAllText(path, new UTF8Encoding(false,true)); }
        catch (FileNotFoundException) {
            if (Directory.GetFiles(folder,key+"-previous-*.json").Length > 0 || Directory.GetFiles(folder,key+"-restore-*.json").Length > 0) throw;
            return null;
        }
    }
    public void Write(string key, string json, bool restoring) {
        string path = PathFor(key);
        string tmp = path + "." + Guid.NewGuid() + ".tmp";
        string backup = Path.Combine(folder, key + (restoring ? "-restore-" : "-previous-")
            + DateTime.UtcNow.ToString("yyyyMMdd-HHmmss-fffffff") + ".json");
        try {
            using(var f = new FileStream(tmp,FileMode.CreateNew,FileAccess.Write,FileShare.None)) {
                byte[] bytes = Encoding.UTF8.GetBytes(json);
                f.Write(bytes,0,bytes.Length);
                f.Flush(true);
            }
            if (File.ReadAllText(tmp) != json) throw new IOException();
            if (File.Exists(path)) File.Replace(tmp,path,backup);
            else File.Move(tmp,path);
        } finally { if(File.Exists(tmp)) File.Delete(tmp); }
        try {
            foreach(var old in Directory.GetFiles(folder,key+"-previous-*.json").OrderByDescending(x=>x).Skip(30))
                File.Delete(old);
        } catch(IOException) {} catch(UnauthorizedAccessException) {}
    }
}

class Dayridge : Form {
    readonly WebView2 web = new WebView2 { Dock = DockStyle.Fill };
    static readonly string root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Dayridge");
    static bool test;
    static int result=1;
    [STAThread] static int Main(string[] args) {
        test = args.Contains("--self-test");
        bool first;
        using(var mutex=new Mutex(true,test ? "Local\\DayridgeTest" : "Local\\DayridgeDesktop",out first)) {
            if (!first) { MessageBox.Show("Dayridge is already open."); return 1; }
            Application.EnableVisualStyles();
            Application.Run(new Dayridge());
            return test ? result : 0;
        }
    }
    protected override async void OnShown(EventArgs args) {
        base.OnShown(args);
        try {
            string home=test ? Path.Combine(Path.GetTempPath(),"DayridgeTest-"+Guid.NewGuid()) : root;
            var vault=new Vault(Path.Combine(home,"Data"));
            if(test) {
                vault.Write("dayridge-watch-v1","{\"base\":100,\"start\":null,\"laps\":[]}",false);
                vault.Write("dayridge-watch-v1","{\"base\":200,\"start\":null,\"laps\":[]}",false);
                if(!File.ReadAllText(Directory.GetFiles(Path.Combine(home,"Data"),"*previous*").Single()).Contains("100")) throw new IOException();
            }
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(home,"WebView"));
            await web.EnsureCoreWebView2Async(env);
            var core=web.CoreWebView2;
            const string page="https://dayridge.invalid/index.html";
            core.SetVirtualHostNameToFolderMapping("dayridge.invalid",Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"web"),CoreWebView2HostResourceAccessKind.Deny);
            core.NavigationStarting+=(s,e)=>e.Cancel=e.Uri!=page;
            core.NewWindowRequested+=(s,e)=>e.Handled=true;
            core.AddHostObjectToScript("vault",vault);
            int step=0;
            string saved=null;
            if(test) core.NavigationCompleted+=async(s,e)=>{
                try {
                    string value=await core.ExecuteScriptAsync("document.querySelectorAll('article').length");
                    const string key="dayridge-v1";
                    if(step==0 && value=="0") {
                        await core.ExecuteScriptAsync("document.querySelector('[data-action=add]').click(); document.querySelector('[name=title]').value='Recovery check'; document.querySelector('dialog form').requestSubmit()");
                        saved=vault.Read(key);
                        if(!saved.Contains("Recovery check")) throw new IOException();
                        step++; core.Reload(); return;
                    }
                    if(step==1 && value=="1" && saved==vault.Read(key)) {
                        vault.Write(key,"{broken",false);
                        step++; core.Reload(); return;
                    }
                    if(step==2 && value=="0" && vault.Read(key)=="{broken") {
                        var latest=Directory.GetFiles(Path.Combine(home,"Data"),key+"-previous-*.json").OrderByDescending(x=>x).First();
                        vault.Write(key,File.ReadAllText(latest),true);
                        step++; core.Reload(); return;
                    }
                    if(step==3 && value=="1" && saved==vault.Read(key)) result=0;
                } catch(Exception ex) { File.WriteAllText("self-test-error.txt",ex.ToString()); }
                Close();
            };
            core.Navigate(page);
        } catch(Exception ex) {
            if(!test) MessageBox.Show("Dayridge could not start. Check Microsoft Edge WebView2 and available disk space.\n"+ex.Message);
            else File.WriteAllText("self-test-error.txt",ex.ToString());
            Close();
        }
    }
    Dayridge() {
        Text="Dayridge"; Width=1180; Height=830;
        StartPosition=FormStartPosition.CenterScreen;
        if(test) { Opacity=0; ShowInTaskbar=false; }
        Controls.Add(web);
    }
}
