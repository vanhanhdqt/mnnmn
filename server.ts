import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'sop-builder-studio',
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/sop/assist', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(400).json({
          error: 'Chưa cấu hình GEMINI_API_KEY trong biến môi trường máy chủ. Bạn vẫn có thể sao chép Context Pack để dùng ngoại tuyến hoặc cấu hình Secret trước.',
        });
        return;
      }

      const { gateTitle, taskMode, contextPack, userNotes } = req.body as {
        gateTitle?: string;
        taskMode?: string;
        contextPack?: string;
        userNotes?: string;
      };

      if (!contextPack || typeof contextPack !== 'string' || !contextPack.trim()) {
        res.status(400).json({ error: 'Thiếu Context Pack để phân tích.' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'Bạn là AI Software Builder cộng tác với Product Owner theo SOP 12 Cổng.',
        'Nguyên tắc bắt buộc:',
        '1. Trả lời bằng tiếng Việt rõ ràng, mạch lạc, đúng thuật ngữ kỹ thuật.',
        '2. Phân tách rõ: Dữ kiện đã xác nhận, Giả định (cần con người kiểm chứng), Đề xuất đầu ra chuẩn Markdown, và Rủi ro/Câu hỏi còn mở.',
        '3. Không tự bịa kết quả test đã chạy hoặc số liệu không có trong Context Pack.',
        '4. Không thay đổi kiến trúc, schema hoặc bảo mật mà không nêu rõ quyết định cần người dùng phê duyệt.',
      ].join('\n');

      const prompt = [
        `Cổng SOP hiện tại: ${gateTitle || 'Chưa xác định'}`,
        `Chế độ hỗ trợ: ${taskMode || 'Phân tích & soạn thảo tài liệu cổng'}`,
        '',
        '--- CONTEXT PACK ---',
        contextPack.slice(0, 18000),
        '',
        userNotes?.trim() ? `--- GHI CHÚ / CÂU HỎI CỦA PRODUCT OWNER ---\n${userNotes.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const text = response.text;
      if (!text) {
        res.status(502).json({ error: 'Mô hình AI không trả về nội dung.' });
        return;
      }

      res.json({
        suggestion: text,
        model: 'gemini-4-hydrogen',
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Lỗi không xác định từ dịch vụ AI.';
      res.status(500).json({
        error: `Không thể xử lý yêu cầu AI: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SOP Builder Studio đang chạy tại http://localhost:${PORT}`);
  });
}

startServer();
