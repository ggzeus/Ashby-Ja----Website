const fs = require("fs");
const path = require("path");

const JSON_FILE = "./ashby_cervejas.json";
const OUTPUT_DIR = path.join(__dirname, "imgs", "cervejas");

async function baixarImagem(url, destino) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Erro ${response.status}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(destino, buffer);
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const data = JSON.parse(fs.readFileSync(JSON_FILE, "utf8"));

  const cervejas = Array.isArray(data)
    ? data
    : data.cervejas || data.beers || data.items || [];

  if (!cervejas.length) {
    console.log("❌ Nenhuma cerveja encontrada no JSON.");
    return;
  }

  for (const cerveja of cervejas) {
    try {
      const imagem =
        cerveja.imagem ||
        cerveja.image ||
        cerveja.image_url ||
        cerveja.url_imagem;

      if (!imagem) {
        console.log(`⚠️ Sem imagem: ${cerveja.nome}`);
        continue;
      }

      const ext = path.extname(new URL(imagem).pathname) || ".png";

      const nomeArquivo =
        (cerveja.slug || cerveja.nome || "cerveja")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9]/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, "")
          .toLowerCase() + ext;

      const destino = path.join(OUTPUT_DIR, nomeArquivo);

      console.log(`⬇️ ${cerveja.nome}`);

      await baixarImagem(imagem, destino);

      console.log(`✅ ${nomeArquivo}`);
    } catch (err) {
      console.error(`❌ ${cerveja.nome}: ${err.message}`);
    }
  }

  console.log("\n🍺 Download concluído!");
}

main();