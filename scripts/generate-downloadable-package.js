let shell = require("shelljs");
let rimraf = require("rimraf");
let path = require("upath");
let zipAFolder = require("zip-a-folder");

let mainPolitePopDir = path.join(__dirname, "../polite-pop-v1.4.17");
let mainDemoDir = path.join(__dirname, "../demo");
let mainSecretDir = path.join(__dirname, "../secret");

let downloadsDir = path.join(__dirname, "../member/downloads/");
let selfHostDir = path.join(downloadsDir, "polite-pop-self-host-v1.4.17");
let selfHostPolitePopDir = path.join(selfHostDir, "polite-pop-v1.4.17");
let selfHostDemoDir = path.join(selfHostDir, "demo");
let selfHostSecretDir = path.join(selfHostDir, "secret");

let selfHostZip = path.join(downloadsDir, "polite-pop-self-host-v1.4.17.zip");

// remove the self host dir
rimraf(selfHostDir, {glob:false}, res => {
  // remove the self host zip
  shell.rm(selfHostZip);

  // made the self host dir again, as well as the 3 sub-directories
  shell.mkdir(selfHostDir);
  shell.mkdir(selfHostPolitePopDir);
  shell.mkdir(selfHostDemoDir);
  shell.mkdir(selfHostSecretDir);

  // copy everything from polite pop dist dir to polite pop downloads dir
  shell.cp("-R", mainPolitePopDir, selfHostDir);
  // remove unminified source files from this dir
  shell.rm(path.join(selfHostPolitePopDir, "polite-pop.css"));
  shell.rm(path.join(selfHostPolitePopDir, "polite-pop.js"));

  // copy the necessary demo files
  shell.cp(path.join(mainDemoDir, "circular-progress.css"), selfHostDemoDir);
  shell.cp(path.join(mainDemoDir, "demo.js"), selfHostDemoDir);

  // copy the secret dashboard file
  shell.cp(path.join(mainSecretDir, "dashboard.js"), selfHostSecretDir);

  // copy and rename the readme
  shell.cp(path.join(downloadsDir, "README-self-host-src.md"), path.join(selfHostDir, "README.md"));

  zipAFolder.zip(selfHostDir, selfHostZip);
});

