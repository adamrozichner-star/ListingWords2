import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request) {
  try {
    const body = await request.json();
    const { propertyDetails, imageData } = body;

    const { address, price, bedrooms, bathrooms, sqft, propertyType, yearBuilt, highlights, neighborhood } = propertyDetails;

    const prompt = `You are an expert real estate copywriter. Generate compelling marketing content for this property listing.

PROPERTY DETAILS:
- Address: ${address || 'Not provided'}
- Price: ${price ? '$' + Number(price).toLocaleString() : 'Contact for pricing'}
- Property Type: ${propertyType || 'Residential'}
- Bedrooms: ${bedrooms || 'N/A'}
- Bathrooms: ${bathrooms || 'N/A'}
- Square Feet: ${sqft || 'N/A'}
- Year Built: ${yearBuilt || 'N/A'}
- Neighborhood: ${neighborhood || 'N/A'}
- Key Features: ${highlights || 'Not specified'}

Generate the following content in JSON format:

{
  "mlsDescription": "A compelling 150-200 word MLS listing description. Professional tone, highlights key features, creates urgency, ends with call to action.",
  
  "socialCaption": "An engaging Instagram/Facebook caption with emojis, key stats, bullet points for features, location tag suggestion, and relevant hashtags. Should be under 300 words.",
  
  "instagramCarousel": ["Slide 1 content suggestion", "Slide 2 content suggestion", "Slide 3 content suggestion", "Slide 4 content suggestion", "Slide 5 content suggestion"],
  
  "emailTemplate": "A professional email template for buyer outreach. Include subject line, personalized greeting placeholder [First Name], property highlights, and clear call to action. Include placeholders for agent details at the end.",
  
  "hashtags": "A string of 15-20 relevant real estate hashtags separated by spaces"
}

IMPORTANT: 
- Make the content compelling, professional, and ready to use
- Avoid generic phrases - be specific to this property
- Create urgency without being pushy
- Highlight unique selling points
- Return ONLY valid JSON, no markdown or extra text`;

    // Build message content
    let messageContent = [];
    
    // Add images if provided (up to 3)
    if (imageData && imageData.length > 0) {
      for (const img of imageData.slice(0, 3)) {
        if (img.base64 && img.mediaType) {
          messageContent.push({
            type: 'image',
            source: {
              type: 'base64',
              media_type: img.mediaType,
              data: img.base64,
            },
          });
        }
      }
    }
    
    messageContent.push({ type: 'text', text: prompt });

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: messageContent }],
    });

    const responseText = response.content[0].text;
    
    // Parse JSON from response
    let content;
    try {
      content = JSON.parse(responseText);
    } catch {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        content = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Could not parse AI response');
      }
    }

    return NextResponse.json({ success: true, content });
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
