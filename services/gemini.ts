import { GoogleGenAI } from "@google/genai";

interface GeminiConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

export const solveMathProblem = async (
  prompt: string,
  imageBase64?: string,
  mimeType: string = 'image/jpeg',
  signal?: AbortSignal,
  config?: GeminiConfig
): Promise<string> => {
  try {
    // Determine API Key:
    // 1. User config from UI
    // 2. Vite environment variable (VITE_API_KEY)
    // 3. Fallback to process.env for other environments
    let defaultKey = "";
    try {
      // @ts-ignore - Handle Vite environment variables
      if (import.meta && import.meta.env && import.meta.env.VITE_API_KEY) {
        // @ts-ignore
        defaultKey = import.meta.env.VITE_API_KEY;
      } else if (typeof process !== "undefined" && process.env && process.env.API_KEY) {
        defaultKey = process.env.API_KEY;
      }
    } catch (e) {
      // Ignore env access errors
      console.warn("Environment variable access failed", e);
    }

    const finalApiKey = config?.apiKey || defaultKey;
    const finalModel = config?.model || 'gemini-3-pro-preview';

    if (!finalApiKey) {
      throw new Error("请在左侧配置中填写 API Key，或在 Vercel 环境变量中配置 VITE_API_KEY");
    }

    // Initialize the client with the selected key
    const ai = new GoogleGenAI({ apiKey: finalApiKey });

    let contents: any;

    if (imageBase64) {
      // Clean base64 string if it contains metadata header
      const cleanBase64 = imageBase64.split(',')[1] || imageBase64;
      
      contents = {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      };
    } else {
      contents = prompt;
    }

    const response = await ai.models.generateContent({
      model: finalModel,
      contents: contents,
      config: {
        systemInstruction: `你是一位精通数学与前端开发的全栈工程师。

**任务**：
请为用户的数学/几何题目生成一个**完整的、单文件的 HTML 应用**。
这个 HTML 页面就是最终的解题预览页面。

**页面结构与功能要求**：
1. **布局设计**：
   - 采用**垂直分栏布局 (Vertical Layout)**：
     - **上部分 (Top Section, 固定高度 55vh)**：3D 交互式图形容器。**背景色必须为纯白色 (#ffffff)**。
     - **下部分 (Bottom Section, 剩余空间可滚动)**：详细的解题文档。背景色白色。
   - 理由：垂直布局能让文档区域获得完整宽度，便于阅读长公式，同时保持 3D 图形始终可见。
   - 整体风格：现代、学术、极简。

2. **文档区 (Document Part - Bottom)**：
   - 包含：题目重述、解题思路、详细推导步骤、最终答案。
   - **排版**：使用优美的 HTML/CSS 排版，标题清晰，段落间距适宜。padding 适当。
   - **数学公式**：**必须使用 MathJax** 进行渲染。
     - 在 <head> 中引入 MathJax CDN。
     - 配置 MathJax 识别行内公式 ($...$) 和块级公式 ($$...$$)。
     - 确保生成的 LaTeX 语法正确。

3. **3D 交互演示区 (3D Interaction Part - Top)**：
   - **技术栈**：使用 **Three.js** (CDN) 绘制题目描述的几何模型。
   - **视觉风格 (关键 - 美观优化)**：
     - **场景背景**：**纯白色 (#ffffff)**，必须设置 \`scene.background = new THREE.Color(0xffffff);\`.
     - **几何体面 (Faces)**：使用**深蓝色/靛青色** (如 #3b82f6)，设置**低透明度** (opacity: 0.1~0.2)，开启 \`transparent: true\`, \`side: THREE.DoubleSide\`。这能让内部结构可见。
     - **几何体边框 (Edges)**：**深灰色** (#1e293b)，线条清晰锐利。请使用 \`EdgesGeometry\` 配合 \`LineBasicMaterial\`。
     - **顶点 (Vertices)**：**醒目样式**。在每个顶点位置添加一个小球体 (\`SphereGeometry\`)，颜色使用**橙色或金色** (#f59e0b)，使其清晰可见。
     - **辅助线 (Auxiliary Lines)**：使用**鲜红色** (#ef4444)，若解题步骤需要，使用虚线 (\`LineDashedMaterial\`)。
     - **文字标签 (Labels)**：使用 **CSS2DRenderer** 或 HTML Overlay。文字颜色为**黑色**，加粗，带白色背景或描边，确保在任何背景下可见。

   - **动态解题演示 (关键)**：
     - 在 3D 视图容器内部（例如左上角）添加一个悬浮的**步骤控制面板**。
     - 包含：[上一步] [下一步] 按钮，以及当前步骤的文字说明（例如："Step 1: 连接辅助线 AC"）。
     - **逻辑实现**：
       - 将几何体构建过程模块化。
       - **Step 0**: 仅显示题目初始给定的几何体（基础点、线、面）。
       - **Step 1...N**: 随着步骤推进，动态添加/显示辅助线、截面、高亮区域等。
       - 点击按钮时，更新场景中的可见对象 (visible = true/false)。

   - **基本交互**：
     - \`OrbitControls\` 支持鼠标旋转、缩放、平移。
     - **全屏功能**：角落添加“⛶ 全屏”按钮。
     - **自适应**：Canvas 随窗口 resize。

**代码要求**：
- 输出**纯 HTML 代码**（包含 <style> 和 <script>）。
- 引入 Tailwind CSS (CDN)。
- 引入 Three.js (ES Modules from unpkg or esm.sh)。确保 import map 配置正确或直接使用 type="module"。
- **不要**在 HTML 代码块外部输出任何 Markdown 文本或解释。直接返回 HTML。

**回答格式**：
\`\`\`html
<!DOCTYPE html>
<html>
...
</html>
\`\`\``,
      },
    });

    if (signal?.aborted) {
        throw new Error("Request aborted");
    }

    return response.text || "未生成解决方案。";
  } catch (error: any) {
    if (signal?.aborted || error.message === "Request aborted") {
        throw new Error("已取消生成");
    }
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "生成解决方案失败。");
  }
};