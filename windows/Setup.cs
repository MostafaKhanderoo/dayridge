using System;
using System.IO;
using System.IO.Compression;
using System.Windows.Forms;
using System.Reflection;
using System.Diagnostics;

class Setup {
    [STAThread] static int Main(string[] args) {
        bool test=args.Length==1 && args[0]=="--self-test";
        if(!test && MessageBox.Show("Install Dayridge for this Windows account?\n\nCreates a Start menu shortcut. Existing data stays in place. Requires Microsoft Edge WebView2.","Dayridge Setup",MessageBoxButtons.OKCancel)!=DialogResult.OK) return 0;
        try {
            string root=test ? Path.Combine(Path.GetTempPath(),"DayridgeSetup-"+Guid.NewGuid()) :
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Programs","Dayridge");
            string dir=Path.Combine(root,Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(dir);
            using(var zip=new ZipArchive(Assembly.GetExecutingAssembly().GetManifestResourceStream("payload"),ZipArchiveMode.Read))
                zip.ExtractToDirectory(dir);
            string exe=Path.Combine(dir,"Dayridge.exe");
            dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
            var link=Path.Combine(test ? root : Environment.GetFolderPath(Environment.SpecialFolder.Programs),"Dayridge.lnk");
            dynamic shortcut=shell.CreateShortcut(link);
            shortcut.TargetPath=exe;
            shortcut.WorkingDirectory=dir;
            shortcut.Save();
            if(test) {
                if(!File.Exists(link)) return 2;
                using(var p=Process.Start(exe,"--self-test")) return p.WaitForExit(30000) ? p.ExitCode : 3;
            }
            Process.Start(exe);
            return 0;
        } catch(Exception e) {
            if(!test) MessageBox.Show(e.Message,"Dayridge Setup");
            else File.WriteAllText("setup-error.txt",e.ToString());
            return 1;
        }
    }
}
