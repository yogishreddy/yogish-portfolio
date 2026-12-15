const { chromium } = require("playwright-core");
const fs = require("node:fs");
const roles = JSON.parse(fs.readFileSync("frontend/data/roles.json", "utf8"));
const base = fs.readFileSync("resumes/base.html", "utf8");
const bullets = base.match(/<li>.*?<\/li>/g);
const projects = base
  .split("<h2>Independent projects</h2>")[1]
  .split("<h2>Production skills")[0]
  .trim()
  .split(/\n(?=<h3>)/);
projects.push(
  "<h3>Santha — Telugu Voice Assistant for Grocery Shopping · Challenge submission</h3>Built a Telugu voice-first grocery assistant with Python and Docker Compose for Round 2 of the Build for Bharat &amp; GeeksforGeeks × OpenAI Build with Codex Challenge.",
);
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage();
    await p.setContent(base);
    await p.pdf({
      preferCSSPageSize: true,
      path: "frontend/public/Yogish-Reddy-Dwarampudi.pdf",
    });
    for (const r of roles) {
      const html = base
        .replace("DevOps &amp; AI Engineer", r.title)
        .replace(
          "<strong>DevOps &amp; AI Engineer</strong>",
          "<strong>Target role · " + r.title + "</strong>",
        )
        .replace(
          "<h2>Professional experience",
          '<p style="margin:12px 0 0">' +
            r.summary +
            "</p><h2>Professional experience",
        )
        .replace(
          /<ul>.*?<\/ul>/s,
          "<ul>" + r.order.map((i) => bullets[i]).join("") + "</ul>",
        )
        .replace(
          /<h2>Independent projects.*?<h2>Production skills/s,
          "<h2>Selected independent projects</h2>" +
            r.projects.map((i) => projects[i]).join("") +
            "<h2>Production skills",
        )
        .replace("14px/1.41", "14px/1.37");
      await p.setContent(html);
      const pdf = await p.pdf({
        preferCSSPageSize: true,
        path: "frontend/public/Yogish-Reddy-" + r.slug + ".pdf",
      });
      console.log(
        r.slug,
        pdf.toString("latin1").match(/\/Type \/Page\b/g)?.length,
      );
    }
  } finally {
    await b.close();
  }
})();
