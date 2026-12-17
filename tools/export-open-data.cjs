const fs = require("node:fs");
const path = require("node:path");
const { mongo: { MongoClient } } = require("mongoose");

const year = Number(process.argv[2]);
const dir = path.resolve(__dirname, "../open-data/prayer-times/tr-kktc");
const prayers = ["imsak", "gunes", "ogle", "ikindi", "aksam", "yatsi"];
const reference = name => path.join(dir, `prayer-times.${name}.json`);

async function run() {
  if (!process.env.MONGO_URI || !Number.isInteger(year) || year < 2000 || year > 3000) {
    throw new Error("Set MONGO_URI and run node tools/export-open-data.cjs YEAR");
  }
  const file = reference(year);
  if (fs.existsSync(file)) throw new Error(`${file} already exists`);
  const client = new MongoClient(process.env.MONGO_URI, {
    appName: "tr-kktc-export", maxPoolSize: 1, serverSelectionTimeoutMS: 10000,
  });
  const tmp = file + ".partial";
  const fd = fs.openSync(tmp, "wx");
  try {
    await client.connect();
    const db = client.db();
    const states = new Map(require(reference("states")).map(s => [s._id, s.country_id]));
    const districts = await db.collection("districts").find(
      { country_id: { $in: ["1", "2"] } },
      { projection: { name: 1, name_en: 1, url: 1, state_id: 1, country_id: 1,
        createdAt: 1, updatedAt: 1, updated_at: 1, copied_from: 1, display_name: 1 } }
    ).sort({ _id: 1 }).toArray();
    const byId = new Map(districts.map(d => [d._id, d]));
    const previous = require(reference("districts"));
    if (!districts.length || previous.some(d => !byId.has(d._id))) throw new Error("Missing historical districts");
    for (const d of districts) {
      if (states.get(d.state_id) !== d.country_id ||
          (d.copied_from && byId.get(d.copied_from)?.state_id !== d.state_id)) {
        throw new Error(`Check parent for ${d._id}`);
      }
    }
    const start = Date.UTC(year, 0, 1), end = Date.UTC(year + 1, 0, 1);
    const days = (end - start) / 86400000;
    const meta = { year, country: "TR-KKTC", total_districts: districts.length,
      total_records: districts.length * days, generated_at: new Date().toISOString() };
    fs.writeSync(fd, JSON.stringify({ meta }, null, 2).slice(0, -2) + ',\n  "data": [\n');
    let count = 0;
    // Keep queries and memory bounded, ordered by the unique district/date index.
    for (let i = 0; i < districts.length; i += 32) {
      const batch = districts.slice(i, i + 32);
      const cursor = db.collection("prayer_times").find({
        district_id: { $in: batch.map(d => d._id) },
        date: { $gte: new Date(start), $lt: new Date(end) },
      }, { projection: { _id: 0, date: 1, district_id: 1, hijri_date: 1, times: 1,
        "meta.source": 1, "meta.copied_from": 1 }, batchSize: 2000, maxTimeMS: 60000 })
        .sort({ district_id: 1, date: 1 }).hint({ district_id: 1, date: 1 });
      let chunk = "";
      for await (const row of cursor) {
        const d = districts[Math.floor(count / days)];
        if (row.district_id !== d?._id || row.date.getTime() !== start + count % days * 86400000 ||
            !row.hijri_date?.full_date || !row.meta?.source || row.meta.copied_from !== d.copied_from ||
            prayers.some(k => !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(row.times?.[k]))) {
          throw new Error(`Invalid row ${count} at ${row.district_id} ${row.date.toISOString()}`);
        }
        chunk += (count++ ? ",\n" : "") + JSON.stringify(row, null, 2).replace(/^/gm, "    ");
        if (chunk.length > 1024 * 1024) {
          fs.writeSync(fd, chunk);
          chunk = "";
        }
      }
      fs.writeSync(fd, chunk);
      console.log(`${count}/${meta.total_records}`);
    }
    if (count !== meta.total_records) throw new Error("Incomplete year");
    fs.writeSync(fd, "\n  ]\n}\n");
    // Preserve historical order and extended JSON dates in the reference file.
    const known = new Set(previous.map(d => d._id));
    const refs = previous.map(d => {
      const current = byId.get(d._id);
      return { ...d, copied_from: current.copied_from, display_name: current.display_name };
    });
    for (const d of districts.filter(d => !known.has(d._id))) {
      for (const key of ["createdAt", "updatedAt", "updated_at"]) {
        if (d[key] instanceof Date) d[key] = { $date: d[key].toISOString() };
      }
      refs.push(d);
    }
    fs.writeFileSync(reference("districts"), JSON.stringify(refs, null, 2) + "\n");
    fs.renameSync(tmp, file);
    console.log(meta);
  } finally {
    fs.closeSync(fd);
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    await client.close();
  }
}

run().catch(err => { console.error(err.message); process.exitCode = 1; });
