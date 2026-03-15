import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import * as cheerio from "cheerio";

const app = express();
app.use(express.json());

// API route for extraction
app.post("/api/extract", async (req, res) => {
    const { startId, endId, subject, baseUrl } = req.body;

    if (!startId || !endId) {
      return res.status(400).json({ error: "Start ID and End ID are required." });
    }

    const results = [];
    let totalScanned = 0;

    const start = parseInt(startId);
    const end = parseInt(endId);
    const base = baseUrl || "https://www.ndmscbd.org/application-print/";

    if (end - start > 100) {
        return res.status(400).json({ error: "Range too large. Please limit to 100 IDs per request." });
    }

    for (let id = start; id <= end; id++) {
      totalScanned++;
      const url = `${base.endsWith('/') ? base : base + '/'}${id}`;
      try {
        const response = await axios.get(url, { timeout: 8000 });
        const $ = cheerio.load(response.data);
        const bodyText = $("body").text();

        // Helper to extract by label
        const getVal = (label: string) => {
            // Try finding in table cells first
            let val = "";
            $(`td:contains("${label}")`).each((i, el) => {
                const text = $(el).text().trim();
                if (text === label || text.startsWith(label)) {
                    val = $(el).next().text().trim();
                    if (!val) {
                        // Maybe it's in the same cell after a colon
                        const parts = text.split(/[:\t]/);
                        if (parts.length > 1) val = parts[1].trim();
                    }
                }
            });
            
            // Regex fallback
            if (!val) {
                const regex = new RegExp(`${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[:\t-]?\\s*([^\\n\\r\\t]+)`, "i");
                const match = bodyText.match(regex);
                if (match) val = match[1].trim();
            }
            return val;
        };

        const applicantName = getVal("Name (English)");
        const mobileNumber = getVal("Mobile");
        const applySubject = getVal("Apply Subject");
        
        // Specific handling for Application No and Roll No in header-row format
        let applicationId = getVal("Application No.");
        let rollNo = getVal("Roll No.");
        let officeUseData: any = null;

        const headerRow = $('tr:contains("Application No.")');
        if (headerRow.length) {
            const nextRow = headerRow.next('tr');
            const headerCells = headerRow.find('td, th').toArray();
            const appIdx = headerCells.findIndex(el => $(el).text().includes("Application No."));
            const rollIdx = headerCells.findIndex(el => $(el).text().includes("Roll No."));
            
            if (appIdx !== -1 && !applicationId) applicationId = nextRow.find('td').eq(appIdx).text().trim();
            if (rollIdx !== -1 && !rollNo) rollNo = nextRow.find('td').eq(rollIdx).text().trim();

            // Extract office use checkboxes/status
            officeUseData = {};
            headerCells.forEach((el, idx) => {
                const label = $(el).text().trim();
                if (!label.includes("Application No.") && !label.includes("Roll No.")) {
                    officeUseData[label] = nextRow.find('td').eq(idx).text().trim();
                }
            });
        }

        // Extract Applicant Image
        let imageUrl = "";
        $('img').each((i, img) => {
            const src = $(img).attr('src');
            const alt = $(img).attr('alt') || "";
            // Common patterns for applicant images
            if (src && (src.includes('applicant') || src.includes('photo') || alt.toLowerCase().includes('applicant') || alt.toLowerCase().includes('image'))) {
                imageUrl = src.startsWith('http') ? src : `https://www.ndmscbd.org${src.startsWith('/') ? '' : '/'}${src}`;
            }
        });
        // Fallback: first image that isn't a logo
        if (!imageUrl) {
            $('img').each((i, img) => {
                const src = $(img).attr('src');
                if (src && !src.includes('logo') && !src.includes('banner')) {
                    imageUrl = src.startsWith('http') ? src : `https://www.ndmscbd.org${src.startsWith('/') ? '' : '/'}${src}`;
                    return false; // break
                }
            });
        }

        const email = getVal("Email");
        const fatherName = getVal("Father Name");
        const motherName = getVal("Mother Name");
        const nid = getVal("NID");
        const dob = getVal("Date of Birth");
        const gender = getVal("Gender");
        const address = getVal("Address");
        const district = getVal("District");
        const division = getVal("Division");

        // Extract tables (Academic History, etc.)
        const extractTable = (headerText: string, fallbackHeaders?: string[]) => {
            const tableData: any[] = [];
            let table = $(`table:contains("${headerText}")`).last();
            
            // If not found by title, try finding by column headers
            if (!table.length && fallbackHeaders) {
                $(`table`).each((i, t) => {
                    const firstRowText = $(t).find('tr').first().text().toLowerCase();
                    if (fallbackHeaders.every(h => firstRowText.includes(h.toLowerCase()))) {
                        table = $(t);
                        return false;
                    }
                });
            }

            if (table.length) {
                const rows = table.find("tr");
                const headers: string[] = [];
                rows.first().find("td, th").each((i, el) => { headers.push($(el).text().trim()); });
                
                rows.slice(1).each((i, row) => {
                    const rowObj: any = {};
                    $(row).find("td").each((j, cell) => {
                        if (headers[j]) rowObj[headers[j]] = $(cell).text().trim();
                    });
                    if (Object.keys(rowObj).length > 0 && !Object.values(rowObj).every(v => v === "N/A" || !v || v === ".")) {
                        tableData.push(rowObj);
                    }
                });
            }
            return tableData;
        };

        const academicHistory = extractTable("Academic History", ["Degree/Examination", "Institution"]);
        const workHistory = extractTable("Work History", ["Organization", "Designation"]);
        const teachingExperience = extractTable("Teaching Experience", ["Subject", "Class"]);
        const languageSkills = extractTable("Language Skills", ["Language", "Proficiency"]);
        const ntrca = extractTable("NTRCA", ["Passing Year", "Obtained Marks"]);

        const reasons = getVal("Reasons for Application");
        const strengths = getVal("Your strengths based on your experiences");
        const computerSkills = getVal("Computer Skill");
        const hobbies = getVal("Special Skills and Hobbies");

        if (applicantName || mobileNumber || applySubject) {
            const matchesSubject = !subject || (applySubject && applySubject.toLowerCase().includes(subject.toLowerCase()));
            
            if (matchesSubject) {
                results.push({
                    id,
                    name: applicantName || "N/A",
                    mobile: mobileNumber || "N/A",
                    subject: applySubject || "N/A",
                    applicationId: applicationId || id.toString(),
                    rollNo,
                    email,
                    fatherName,
                    motherName,
                    nid,
                    dob,
                    gender,
                    address,
                    district,
                    division,
                    academicHistory,
                    workHistory,
                    teachingExperience,
                    languageSkills,
                    reasons,
                    strengths,
                    computerSkills,
                    hobbies,
                    url
                });
            }
        }
      } catch (error) {
        console.error(`Error fetching ID ${id}:`, error.message);
      }
    }

    res.json({
      results,
      totalScanned,
      totalMatching: results.length
    });
  });

async function startServer() {
  const PORT = 3000;

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

// Start server locally
if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
  startServer();
}

export default app;
