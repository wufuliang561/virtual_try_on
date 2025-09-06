
if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const API_URL = 'https://api.tu-zi.com/v1/chat/completions';
const API_KEY = process.env.API_KEY;

export const generateOutfit = async (
    modelBase64: string,
    modelMimeType: string,
    clothingBase64: string,
    clothingMimeType: string
): Promise<string> => {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`,
            },
            body: JSON.stringify({
                model: 'gemini-2.5-flash-image',
                messages: [
                    {
                        role: 'user',
                        content: [
                            {
                                type: 'image_url',
                                image_url: {
                                    url: `data:${modelMimeType};base64,${modelBase64}`
                                }
                            },
                            {
                                type: 'image_url',
                                image_url: {
                                    url: `data:${clothingMimeType};base64,${clothingBase64}`
                                }
                            },
                            {
                                type: 'text',
                                text: '请将第二张图片中的服装物品真实地穿在第一张图片中的人身上，创建虚拟试衣照片。服装物品可能有背景，应该将其移除。最终图片应该只显示穿着新衣服的人。'
                            }
                        ]
                    }
                ]
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Check if response contains image data in OpenAI format
        const message = data.choices?.[0]?.message;
        if (message?.content) {
            if (typeof message.content === 'string') {
                // Look for base64 image data in the response
                const base64Match = message.content.match(/data:image\/[^;]+;base64,([A-Za-z0-9+/=]+)/);
                if (base64Match) {
                    return base64Match[1];
                }
                
                // Look for markdown image format ![alt](url)
                const markdownImageMatch = message.content.match(/!\[.*?\]\((https?:\/\/[^\s\)]+)\)/);
                if (markdownImageMatch) {
                    const imageUrl = markdownImageMatch[1];
                    
                    // Fetch the image from URL and convert to base64
                    const imageResponse = await fetch(imageUrl);
                    if (!imageResponse.ok) {
                        throw new Error(`Failed to fetch image from URL: ${imageResponse.status}`);
                    }
                    
                    const imageBuffer = await imageResponse.arrayBuffer();
                    // Convert ArrayBuffer to base64 safely for large files
                    const uint8Array = new Uint8Array(imageBuffer);
                    let binaryString = '';
                    const chunkSize = 8192; // Process in chunks to avoid stack overflow
                    
                    for (let i = 0; i < uint8Array.length; i += chunkSize) {
                        const chunk = uint8Array.slice(i, i + chunkSize);
                        binaryString += String.fromCharCode(...chunk);
                    }
                    
                    const base64String = btoa(binaryString);
                    return base64String;
                }
                
                // If it's just base64 without the data URL prefix
                const base64OnlyMatch = message.content.match(/^[A-Za-z0-9+/=]+$/);
                if (base64OnlyMatch) {
                    return message.content;
                }
            }
            
            console.error("API did not return an image. Response content:", message.content);
            throw new Error("The AI model did not return an image. It may have refused the request.");
        } else {
            console.error("API response missing expected structure:", data);
            throw new Error("The AI model did not return an image. It may have refused the request.");
        }
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate outfit due to an API error.");
    }
};
