const repo = "Aman88773/portfolio-is-available";
const site = "https://portfolio-is-available.vercel.app";
const expected = [
  ".github/workflows",
  ".vscode",
  "taxi",
  "icon.svg",
  "index.html",
  "manifest.json",
  "tools.html"
];

async function checkAll() {
  console.log("=== 1. GitHub файлдарын тексеру ===");
  const res = await fetch(`https://api.github.com/repos/${repo}/contents`);
  if (!res.ok) {
    console.log("Қате: Репозитория оқылмады ->", res.status);
    return;
  }
  const files = await res.json();
  const names = files.map(f => f.name);

  for (const item of expected) {
    const clean = item.split("/")[0];
    const ok = names.includes(clean);
    console.log(`${ok ? "[OK]" : "[ЖОҚ]"} ${item}`);
  }

  console.log("\n=== 2. Vercel сайтын тексеру ===");
  const siteRes = await fetch(site);
  console.log(`${siteRes.ok ? "[OK]" : "[ҚАТЕ]"} ${site} (Статус: ${siteRes.status})`);
}

checkAll();
