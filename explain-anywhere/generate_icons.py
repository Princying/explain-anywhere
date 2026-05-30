
from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, filename):
    # 创建一个紫色渐变背景的圆形图标
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 画紫色渐变背景
    center = (size // 2, size // 2)
    radius = size // 2
    for i in range(radius, 0, -1):
        alpha = int(255 * (i / radius))
        color = (102, 126, 234, alpha) if i % 2 == 0 else (118, 75, 178, alpha)
        draw.ellipse([center[0] - i, center[1] - i, center[0] + i, center[1] + i], fill=color)
    
    # 画一个白色的问号
    try:
        # 尝试使用系统字体
        font = ImageFont.truetype('Arial', size // 2)
    except:
        try:
            font = ImageFont.truetype('/System/Library/Fonts/Arial.ttf', size // 2)
        except:
            font = ImageFont.load_default()
    
    text = "?"
    # 获取文本的边界框来居中
    if hasattr(font, 'getbbox'):
        bbox = font.getbbox(text)
        text_w = bbox[2] - bbox[0]
        text_h = bbox[3] - bbox[1]
    else:
        text_w, text_h = font.getsize(text)
    
    text_x = (size - text_w) // 2
    text_y = (size - text_h) // 2 - (size // 20)
    
    draw.text((text_x, text_y), text, fill='white', font=font)
    
    img.save(filename)
    print(f"Created {filename}")

# 创建图标目录
os.makedirs('icons', exist_ok=True)

# 生成三种尺寸的图标
create_icon(16, 'icons/icon16.png')
create_icon(48, 'icons/icon48.png')
create_icon(128, 'icons/icon128.png')
