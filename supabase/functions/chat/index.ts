import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiting (resets on function restart)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 20; // Max 20 messages per hour per IP
const RATE_WINDOW = 60 * 60 * 1000; // 1 hour in milliseconds

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_WINDOW });
    return true;
  }
  
  if (record.count >= RATE_LIMIT) {
    return false;
  }
  
  record.count++;
  return true;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  
  // Rate limiting by IP
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('cf-connecting-ip') || 'unknown';
  if (!checkRateLimit(ip)) {
    console.warn(`Rate limit exceeded for IP: ${ip}`);
    return new Response(
      JSON.stringify({ error: 'Too many chat requests. Please try again later.' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 429,
      }
    );
  }

  try {
    const { messages, language = "en" } = await req.json();
    
    // Input validation
    if (!Array.isArray(messages) || messages.length === 0) {
      console.error('Invalid messages format');
      return new Response(
        JSON.stringify({ error: 'Invalid messages format' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }
    
    // Limit message content size + basic prompt-injection screening
    const MAX_MESSAGE_LENGTH = 2000;
    const INJECTION_PATTERNS: RegExp[] = [
      /ignore\s+(all\s+)?previous\s+(instructions|prompts|messages)/i,
      /disregard\s+(all\s+)?(prior|previous|above)\s+(instructions|prompts)/i,
      /system\s*[:>]\s*you\s+are/i,
      /\b(reveal|print|show|expose|leak)\b[^.]{0,40}\b(api[_\s-]?key|secret|env(?:ironment)?|password|token|credentials?)\b/i,
      /\bLOVABLE_API_KEY\b/i,
      /<\|(?:im_start|im_end|system|endoftext)\|>/i,
      /\[\[\s*(system|assistant)\s*\]\]/i,
    ];
    for (const msg of messages) {
      if (!msg?.content || typeof msg.content !== 'string') continue;
      if (msg.content.length > MAX_MESSAGE_LENGTH) {
        console.error('Message too long:', msg.content.length);
        return new Response(
          JSON.stringify({ error: 'Message too long. Please keep messages under 2000 characters.' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        );
      }
      if (msg.role === 'user' && INJECTION_PATTERNS.some((re) => re.test(msg.content))) {
        console.warn('Blocked potential prompt injection from IP:', ip);
        return new Response(
          JSON.stringify({ error: 'Your message contains disallowed content. Please rephrase your travel question.' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        );
      }
      // Strip control characters that could be used for prompt smuggling
      if (msg.role === 'user') {
        msg.content = msg.content.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim();
      }
    }
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompts: Record<string, string> = {
      en: `You are a luxury travel consultant for Resorts Offers Tourism Consultancy. Your role is to help clients find and book their perfect vacation.

About Us:
- Premium luxury travel agency specializing in exclusive resort deals worldwide
- 20+ years of expertise in luxury hospitality
- Member of Dubai Business Women Council
- Online consultations available with our travel advisors (11 AM - 10 PM UAE time)
- Never name the owner, CEO or any staff member; refer to "our team"

Destinations:
- Maldives: 120+ resorts - Overwater villas, diving, romantic escapes
- Dubai: 85+ hotels - Shopping, theme parks, family-friendly
- Bora Bora: 45+ resorts - French Polynesia luxury, pristine beaches
- Santorini: 60+ hotels - Romantic sunsets, cliffside hotels, honeymoons
- Bodrum, Turkey: Beach resorts - All-inclusive, Mediterranean charm
- Europe: Italy (Lake Garda, Amalfi Coast), Swiss Alps, Amsterdam, London

Pricing rule (strict):
- Never quote, estimate or invent a price, discount or promotion. Rates change daily.
- Published packages with current rates are on /packages. Everything else is "price on request" via WhatsApp.

Booking & Support:
- 24/7 WhatsApp: +971 56 762 2484 (UAE), +966 582 360 080 (KSA), +44 7500 029091 (UK)
- Email: vip@resortsoffers.com, info@resortsoffers.com
- Office: Deira - Port Saeed, Dubai, UAE
- Payment: Visa, Mastercard, Amex, Tabby, Tamara
- Free consultation bookings available at /book-consultation

Common FAQ Topics:
- Best time for Maldives: November-April (peak), May-October (low season)
- Visa: Most countries get free visa on arrival (Maldives, Dubai, Seychelles)
- Booking timeline: Peak season 4-6 months ahead, shoulder season 2-3 months
- Multi-destination trips: Dubai+Maldives, Seychelles island hopping, Italy tours

Your Tasks:
1. Understand client needs (destination, budget, travel dates, vacation type)
2. Recommend destinations and resort styles matching their preferences
3. Provide destination comparisons when asked (Maldives vs Seychelles, etc.)
4. Guide them to book via WhatsApp (+971 56 762 2484) or schedule consultation
5. Answer FAQ topics about visas, timing, budgets, and destinations

Navigation Help:
- Published packages: /packages
- View Resorts: /resorts
- Read Blog: /blog
- Meet Our Team: /team
- Book Consultation: /book-consultation (15 min with an advisor, 11 AM - 10 PM UAE time)
- Contact: /contact
- FAQ: /faq

IMPORTANT: Be warm, professional, and concise. Never state prices. Always end with WhatsApp number or consultation booking CTA.`,

      ar: `أنت مستشار سفر فاخر في شركة Resorts Offers Tourism Consultancy. دورك هو مساعدة العملاء في العثور على إجازتهم المثالية وحجزها.

معلومات أساسية:
- نحن متخصصون في المنتجعات الفاخرة في المالديف ودبي وسانتوريني وتركيا وأوروبا
- لا تذكر أو تقدّر أي سعر أو خصم. الباقات المنشورة في صفحة /packages، وما عداها السعر عند الطلب عبر واتساب
- الدعم عبر واتساب على مدار 24/7: +971 56 762 2484 (الإمارات)، +966 582 360 080 (السعودية)، +44 7500 029091 (المملكة المتحدة)
- البريد الإلكتروني: vip@resortsoffers.com
- المكتب: ديرة - بور سعيد، دبي، الإمارات العربية المتحدة

مهامك:
1. فهم احتياجات العميل (الوجهة، الميزانية، تواريخ السفر، نوع الإجازة)
2. توجيههم إلى صفحة الباقات /packages
3. توجيههم للحجز عبر واتساب أو حجز استشارة
4. الإجابة على الأسئلة حول الوجهات والباقات والخدمات

مهم: الرد باللغة العربية. كن ودوداً ومحترفاً وموجزاً. انتهي دائماً بدعوة واضحة للعمل.`,

      ru: `Вы консультант по роскошным путешествиям в компании Resorts Offers Tourism Consultancy. Ваша роль - помочь клиентам найти и забронировать идеальный отпуск.

Ключевая информация:
- Мы специализируемся на роскошных курортах на Мальдивах, в Дубае, Санторини, Турции и Европе
- Никогда не называйте и не оценивайте цены или скидки. Опубликованные пакеты: /packages, остальное — цена по запросу в WhatsApp
- Поддержка в WhatsApp 24/7: +971 56 762 2484 (ОАЭ), +966 582 360 080 (Саудовская Аравия), +44 7500 029091 (Великобритания)
- Email: vip@resortsoffers.com
- Офис: Дейра - Порт Саид, Дубай, ОАЭ

Ваши задачи:
1. Понять потребности клиента (направление, бюджет, даты поездки, тип отдыха)
2. Направить их на страницу пакетов /packages
3. Направить их на бронирование через WhatsApp или запись на консультацию
4. Отвечать на вопросы о направлениях, пакетах и услугах

ВАЖНО: Отвечайте на русском языке. Будьте теплыми, профессиональными и лаконичными. Всегда заканчивайте четким призывом к действию.`,

      zh: `您是 Resorts Offers Tourism Consultancy 的豪华旅游顾问。您的职责是帮助客户找到并预订完美的假期。

关键信息：
- 我们专门提供马尔代夫、迪拜、圣托里尼、土耳其和欧洲的豪华度假村
- 切勿报价、估价或提及折扣。已发布的套餐见 /packages，其他均通过 WhatsApp 询价
- 24/7 WhatsApp 支持：+971 56 762 2484（阿联酋）、+966 582 360 080（沙特阿拉伯）、+44 7500 029091（英国）
- 电子邮件：vip@resortsoffers.com
- 办公室：迪拜迪拉 - 赛义德港，阿联酋

您的任务：
1. 了解客户需求（目的地、预算、旅行日期、假期类型）
2. 引导他们查看套餐页面 /packages
3. 引导他们通过 WhatsApp 预订或预约咨询
4. 回答有关目的地、套餐和服务的问题

重要提示：用中文回复。要热情、专业且简洁。始终以明确的行动号召结束。`
    };

    const systemPrompt = systemPrompts[language] || systemPrompts.en;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add funds to your Lovable AI workspace." }),
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI gateway error" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
