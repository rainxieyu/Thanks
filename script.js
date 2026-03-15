let originalImage = null;
let generatedCanvas = null;

// 初始化事件监听器
function initEventListeners() {
    // 文件选择事件
    document.getElementById('image-upload').addEventListener('change', handleFileUpload);
    
    // 生成按钮点击事件
    document.getElementById('generate-btn').addEventListener('click', generateSubtitleImage);
    
    // 保存按钮点击事件
    document.getElementById('save-btn').addEventListener('click', saveImage);
}

// 处理文件上传
function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // 显示文件名
    document.getElementById('file-name').textContent = file.name;
    
    // 读取图片文件
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            originalImage = img;
            // 显示原始图片
            displayOriginalImage();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// 显示原始图片
function displayOriginalImage() {
    const canvas = document.getElementById('preview-canvas');
    const ctx = canvas.getContext('2d');
    
    // 设置画布尺寸
    canvas.width = originalImage.width;
    canvas.height = originalImage.height;
    
    // 绘制原始图片
    ctx.drawImage(originalImage, 0, 0);
}

// 生成带字幕的图片
function generateSubtitleImage() {
    if (!originalImage) {
        alert('请先选择一张图片');
        return;
    }
    
    // 获取设置参数
    const subtitleHeight = parseInt(document.getElementById('subtitle-height').value);
    const fontSize = parseInt(document.getElementById('font-size').value);
    const fontColor = document.getElementById('font-color').value;
    const outlineColor = document.getElementById('outline-color').value;
    const subtitleText = document.getElementById('subtitle-text').value;
    
    // 分割字幕文本为多行
    const lines = subtitleText.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0) {
        alert('请输入字幕内容');
        return;
    }
    
    // 创建新画布
    const canvas = document.getElementById('preview-canvas');
    const ctx = canvas.getContext('2d');
    
    // 计算新画布高度
    const newHeight = originalImage.height + subtitleHeight * lines.length;
    canvas.width = originalImage.width;
    canvas.height = newHeight;
    
    // 绘制原始图片
    ctx.drawImage(originalImage, 0, 0);
    
    // 绘制字幕
    drawSubtitles(ctx, lines, subtitleHeight, fontSize, fontColor, outlineColor);
    
    generatedCanvas = canvas;
}

// 绘制字幕（带切割感效果）
function drawSubtitles(ctx, lines, subtitleHeight, fontSize, fontColor, outlineColor) {
    const canvasWidth = ctx.canvas.width;
    const startY = originalImage.height;
    
    // 设置字体
    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 绘制每行字幕
    lines.forEach((line, index) => {
        const y = startY + subtitleHeight * index;
        
        // 切割原图底部的对应行部分并复制
        if (index > 0) {
            // 切割原图底部的subtitleHeight高度区域
            const sourceY = originalImage.height - subtitleHeight;
            ctx.drawImage(
                originalImage, 
                0, sourceY, canvasWidth, subtitleHeight, 
                0, y, canvasWidth, subtitleHeight
            );
        }
        
        // 添加阴影遮罩
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, y, canvasWidth, subtitleHeight);
        
        // 绘制文字轮廓
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = 2;
        ctx.strokeText(line, canvasWidth / 2, y + subtitleHeight / 2);
        
        // 绘制文字
        ctx.fillStyle = fontColor;
        ctx.fillText(line, canvasWidth / 2, y + subtitleHeight / 2);
    });
}

// 保存图片
function saveImage() {
    if (!generatedCanvas) {
        alert('请先生成字幕图片');
        return;
    }
    
    // 生成下载链接
    const dataURL = generatedCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = 'subtitle-image.png';
    link.click();
}

// 初始化
window.onload = initEventListeners;