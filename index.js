// ====================== CARREGA O .ENV ======================
// Deve ser a PRIMEIRA linha do arquivo (antes de qualquer import)
import 'dotenv/config';

import { Client, GatewayIntentBits, Partials, EmbedBuilder } from 'discord.js';

// ====================== CONFIGURAÇÕES ======================
const TOKEN = process.env.TOKEN_ID;
const CANAL_FEEDBACK = process.env.CANAL_ID;

// Debug para ajudar a identificar o problema
console.log("🔹 Token carregado:", TOKEN ? "✅ SIM" : "❌ NÃO ENCONTRADO");
console.log("🔹 Canal Feedback:", CANAL_FEEDBACK || "❌ NÃO ENCONTRADO");

if (!TOKEN) {
    console.error("\n❌ ERRO GRAVE: Token não encontrado no arquivo .env");
    console.error("Verifique se o arquivo .env existe na raiz do projeto e contém a linha:");
    console.error("TOKEN=seu_token_aqui");
    process.exit(1);
}

// ====================== CLIENT ======================
const client = new Client({
    intents: Object.values(GatewayIntentBits),
    partials: [Partials.Channel]
});

client.once('ready', () => {
    console.log(`✅ Bot online como ${client.user.tag}`);
});

// ====================== COMANDO AVALIAR ======================
client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    if (message.content.startsWith('!avaliar')) {
        const args = message.content.split('|');

        if (args.length < 3) {
            return message.reply("❌ Use assim:\n`!avaliar produto | nota | comentário + imagem`");
        }

        const produto = args[0].replace('!avaliar', '').trim();
        const nota = args[1].trim();
        const comentario = args[2].trim();
        const imagem = message.attachments.first();

        const embed = new EmbedBuilder()
            .setTitle('📝 Feedback de Compra')
            .addFields(
                { name: 'Produto', value: produto || 'Não informado', inline: true },
                { name: 'Nota', value: nota || 'Não informada', inline: true },
                { name: 'Comentário', value: comentario || 'Sem comentário' }
            )
            .setColor(0x00ff00)
            .setTimestamp();

        if (imagem) {
            embed.setImage(imagem.url);
        }

        // Envia para o canal de feedback
        const canal = client.channels.cache.get(CANAL_FEEDBACK);
        if (canal) {
            await canal.send({ embeds: [embed] });
            message.reply("✅ Feedback enviado com sucesso!");
        } else {
            message.reply("❌ Canal de feedback não encontrado.");
        }
    }
});

client.login(TOKEN);