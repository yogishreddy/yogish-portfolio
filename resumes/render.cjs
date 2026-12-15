const { chromium } = require("playwright-core");
const fs = require("node:fs");
const roles = require("../frontend/data/roles.json");
const template = fs.readFileSync("resumes/base.html", "utf8");

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const outputs = new Map();
  try {
    const page = await browser.newPage();
    for (const role of roles) {
      await page.setContent(template);
      await page.evaluate(({ title, summary, order, projects, slug }) => {
        document.title += " | " + title;
        document.getElementById("focus").textContent = title;
        document.getElementById("summary").textContent = summary;
        for (const [id, keys] of [
          ["work", order],
          ["projects", projects],
        ]) {
          const container = document.getElementById(id);
          const children = keys.map((key) =>
            container.querySelector("#" + key),
          );
          if (children.includes(null)) throw Error("Missing item in " + id);
          container.replaceChildren(...children);
        }
        if (["applied-ai", "forward-deployed", "mlops"].includes(slug)) {
          document
            .getElementById("skills")
            .before(document.getElementById("independent"));
        }
      }, role);
      const pdf = await page.pdf({ preferCSSPageSize: true, tagged: true });
      const count = pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length;
      console.log(role.slug, count);
      if (count !== 1) process.exitCode = 1;
      outputs.set("frontend/public/Yogish-Reddy-" + role.slug + ".pdf", pdf);
    }
    if (!process.exitCode)
      for (const [path, pdf] of outputs) fs.writeFileSync(path, pdf);
  } finally {
    await browser.close();
  }
})();
