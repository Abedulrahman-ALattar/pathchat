import { CONVERSATION_STATES } from '@path-chat/shared';

const localized = (ar, en) => ({ ar, en });

const AGENT_NAME = localized('سارة الأحمد', 'Sara Alahmad');

function minutesAgo(now, minutes) {
  return new Date(now - minutes * 60_000).toISOString();
}

function createMessages(now, entries) {
  return entries.map(([id, sender, minutes, ar, en]) => ({
    id,
    sender,
    at: minutesAgo(now, minutes),
    body: localized(ar, en),
  }));
}

function daysAgo(now, days) {
  return minutesAgo(now, days * 24 * 60);
}

// Contact profile data keyed by conversation id. Contacts without an entry have
// no tags, notes, or earlier conversations, which covers the panel's empty states.
function createContactDetails(now) {
  return {
    'conv-noura': {
      tags: [
        { id: 'noura-tag-1', label: localized('عميلة دائمة', 'Returning customer') },
        { id: 'noura-tag-2', label: localized('توصيل', 'Delivery') },
      ],
      notes: [
        {
          id: 'noura-note-1',
          author: AGENT_NAME,
          at: daysAgo(now, 12),
          body: localized('تفضّل التوصيل بعد الساعة 4 عصرًا.', 'Prefers delivery after 4 PM.'),
        },
      ],
      history: [
        {
          id: 'noura-past-1',
          channel: 'whatsapp',
          at: daysAgo(now, 12),
          summary: localized('استفسار عن مواعيد التوصيل', 'Asked about delivery times'),
        },
        {
          id: 'noura-past-2',
          channel: 'whatsapp',
          at: daysAgo(now, 40),
          summary: localized('تأكيد طلب أقداح القهوة', 'Confirmed a coffee cup order'),
        },
      ],
    },
    'conv-khalid': {
      telegramId: '512874039',
      tags: [{ id: 'khalid-tag-1', label: localized('استبدال', 'Exchange') }],
      history: [
        {
          id: 'khalid-past-1',
          channel: 'telegram',
          at: daysAgo(now, 25),
          summary: localized('سؤال عن جدول المقاسات', 'Asked about the size chart'),
        },
      ],
    },
    'conv-abdullah': { telegramId: '648201557' },
    'conv-mohammed': { telegramId: '733190482' },
  };
}

function withContactDetails(conversations, now) {
  const details = createContactDetails(now);

  return conversations.map((conversation) => ({
    ...conversation,
    customer: {
      tags: [],
      notes: [],
      history: [],
      ...details[conversation.id],
      ...conversation.customer,
    },
  }));
}

export function createMockConversations(now = Date.now()) {
  const conversations = [
    {
      id: 'conv-noura',
      channel: 'whatsapp',
      customer: {
        name: localized('نورة الحربي', 'Noura Alharbi'),
        handle: '+966 55 214 8093',
      },
      state: CONVERSATION_STATES.WAITING_HUMAN,
      handoverReason: localized(
        'طلبت التحدث مع موظف بشأن موعد التوصيل',
        'Asked for a team member about the delivery time',
      ),
      assignedTo: null,
      messages: createMessages(now, [
        [
          'noura-1',
          'customer',
          12,
          'مرحبًا، طلبت طقم قهوة أمس ولم يصلني أي تحديث.',
          "Hi, I ordered the coffee set yesterday and haven't received any update.",
        ],
        [
          'noura-2',
          'bot',
          11,
          'أهلًا نورة، طلبك رقم 4821 قيد التجهيز وسيُشحن خلال 24 ساعة.',
          'Hi Noura, order 4821 is being prepared and will ship within 24 hours.',
        ],
        [
          'noura-3',
          'customer',
          8,
          'لكن التوصيل كان مفترض يكون اليوم. هل يمكن تأكيد الموعد الجديد؟',
          "But delivery was supposed to be today. Can you confirm the new time?",
        ],
        [
          'noura-4',
          'bot',
          7,
          'أتفهم ذلك. لا أستطيع تأكيد موعد جديد من دون مساعدة الفريق.',
          "I understand. I can't confirm a new time without help from the team.",
        ],
        [
          'noura-5',
          'customer',
          5,
          'أفضّل التحدث مع موظف من فضلك.',
          "I'd prefer to speak with a team member, please.",
        ],
        [
          'noura-6',
          'bot',
          3,
          'تم تحويل محادثتك إلى الفريق، وسيرد عليك أول موظف متاح.',
          'Your chat has been handed to the team. The first available agent will reply.',
        ],
      ]),
    },
    {
      id: 'conv-khalid',
      channel: 'telegram',
      customer: {
        name: localized('خالد العتيبي', 'Khalid Alotaibi'),
        handle: '@khalid_otaibi',
      },
      state: CONVERSATION_STATES.HUMAN,
      handoverReason: localized('طلب استبدال مقاس', 'Requested a size exchange'),
      assignedTo: AGENT_NAME,
      messages: createMessages(now, [
        [
          'khalid-1',
          'customer',
          185,
          'مساء الخير، وصلني العباية بمقاس أصغر من طلبي.',
          'Good evening, the abaya arrived in a smaller size than I ordered.',
        ],
        [
          'khalid-2',
          'bot',
          184,
          'نعتذر عن ذلك. يمكننا ترتيب استبدال خلال 3 أيام من الاستلام.',
          'Sorry about that. We can arrange an exchange within 3 days of delivery.',
        ],
        [
          'khalid-3',
          'customer',
          181,
          'ممتاز، هل الاستبدال متاح لمقاس L؟',
          'Great, is the exchange available in size L?',
        ],
        [
          'khalid-4',
          'bot',
          180,
          'سأحوّل محادثتك إلى أحد أعضاء الفريق لتأكيد التوفر.',
          "I'll pass your chat to a team member to confirm availability.",
        ],
        [
          'khalid-5',
          'human',
          160,
          'مرحبًا خالد، تم حجز مقاس L لك. هل تفضّل استلامه من الفرع أم عبر الشحن؟',
          "Hi Khalid, I've reserved size L for you. Would you like to pick it up in store or have it shipped?",
        ],
        [
          'khalid-6',
          'customer',
          30,
          'الشحن أفضل. كم تستغرق المدة؟',
          'Shipping is better. How long will it take?',
        ],
        [
          'khalid-7',
          'human',
          28,
          'التوصيل خلال يومين عمل، وسنرسل رقم التتبع فور خروجه من المستودع.',
          "Delivery takes two business days. We'll send the tracking number as soon as it leaves the warehouse.",
        ],
        [
          'khalid-8',
          'customer',
          10,
          'شكرًا لك، سأنتظر رقم التتبع.',
          "Thanks, I'll wait for the tracking number.",
        ],
        [
          'khalid-9',
          'human',
          8,
          'تم تجهيز الشحنة، وسيصلك رقم التتبع خلال ساعة.',
          'The shipment is ready and your tracking number will arrive within an hour.',
        ],
      ]),
    },
    {
      id: 'conv-reem',
      channel: 'whatsapp',
      customer: {
        name: localized('ريم القحطاني', 'Reem Alqahtani'),
        handle: '+966 50 337 1142',
      },
      state: CONVERSATION_STATES.BOT,
      handoverReason: null,
      assignedTo: null,
      messages: createMessages(now, [
        [
          'reem-1',
          'customer',
          18,
          'هل يتوفر شامبو اللافندر؟',
          'Is the lavender shampoo in stock?',
        ],
        [
          'reem-2',
          'bot',
          17,
          'نعم، متوفر حاليًا بسعر 65 ريالًا. هل ترغبين بإضافته إلى السلة؟',
          "Yes, it's in stock at 65 SAR. Would you like to add it to your cart?",
        ],
        ['reem-3', 'customer', 15, 'نعم من فضلك.', 'Yes, please.'],
        [
          'reem-4',
          'bot',
          14,
          'تمت الإضافة إلى سلتك. يمكنك إتمام الطلب من الرابط المرسل إلى واتساب.',
          'Added to your cart. You can complete the order from the link sent to WhatsApp.',
        ],
      ]),
    },
    {
      id: 'conv-abdullah',
      channel: 'telegram',
      customer: {
        name: localized('عبدالله الشمري', 'Abdullah Alshammari'),
        handle: '@abdullah_sh',
      },
      state: CONVERSATION_STATES.WAITING_HUMAN,
      handoverReason: localized(
        'البوت لم يفهم طلب الفاتورة الضريبية',
        "Bot couldn't understand the tax invoice request",
      ),
      assignedTo: null,
      messages: createMessages(now, [
        [
          'abdullah-1',
          'customer',
          46,
          'أحتاج فاتورة ضريبية لطلب رقم 4790.',
          'I need a tax invoice for order 4790.',
        ],
        [
          'abdullah-2',
          'bot',
          45,
          'يمكنك تحميل الفاتورة من صفحة الطلبات في حسابك.',
          'You can download the invoice from the orders page in your account.',
        ],
        [
          'abdullah-3',
          'customer',
          42,
          'جرّبت لكن الرابط لا يفتح.',
          "I tried, but the link won't open.",
        ],
        [
          'abdullah-4',
          'bot',
          41,
          'لم أفهم المشكلة تمامًا. تم تحويلك إلى الفريق لمساعدتك.',
          "I didn't fully understand the issue. I've handed you to the team for help.",
        ],
      ]),
    },
    {
      id: 'conv-lina',
      channel: 'whatsapp',
      customer: {
        name: localized('لينا حداد', 'Lina Haddad'),
        handle: '+966 54 902 6618',
      },
      state: CONVERSATION_STATES.BOT,
      handoverReason: null,
      assignedTo: null,
      messages: createMessages(now, [
        [
          'lina-1',
          'customer',
          122,
          'متى يفتح فرعكم في جدة؟',
          'When does your Jeddah branch open?',
        ],
        [
          'lina-2',
          'bot',
          121,
          'فرع جدة مفتوح يوميًا من 10 صباحًا حتى 11 مساءً.',
          'The Jeddah branch is open daily from 10 AM to 11 PM.',
        ],
        [
          'lina-3',
          'customer',
          72,
          'وهل يوجد موقف سيارات؟',
          'Is there parking?',
        ],
        [
          'lina-4',
          'bot',
          70,
          'نعم، يوجد موقف مجاني خلف المبنى للعملاء.',
          'Yes, free customer parking is available behind the building.',
        ],
      ]),
    },
    {
      id: 'conv-hind',
      channel: 'whatsapp',
      customer: {
        name: localized('هند الزهراني', 'Hind Alzahrani'),
        handle: '+966 56 481 2209',
      },
      state: CONVERSATION_STATES.HUMAN,
      handoverReason: localized(
        'طلبت تعديل عنوان الشحن',
        'Requested a shipping address change',
      ),
      assignedTo: AGENT_NAME,
      messages: createMessages(now, [
        [
          'hind-1',
          'customer',
          305,
          'أحتاج تغيير عنوان التوصيل للطلب 4762.',
          'I need to change the delivery address for order 4762.',
        ],
        [
          'hind-2',
          'bot',
          304,
          'يمكنني مساعدتك في ذلك. ما هو العنوان الجديد؟',
          'I can help with that. What is the new address?',
        ],
        [
          'hind-3',
          'customer',
          302,
          'حي الياسمين، شارع الملك عبدالعزيز، مبنى 12.',
          'Al Yasmin district, King Abdulaziz Road, building 12.',
        ],
        [
          'hind-4',
          'human',
          250,
          'تم تحديث العنوان بنجاح. سيصل الطلب غدًا بين 4 و7 مساءً.',
          'The address has been updated. Your order will arrive tomorrow between 4 and 7 PM.',
        ],
        ['hind-5', 'customer', 245, 'شكرًا جزيلًا.', 'Thank you very much.'],
        ['hind-6', 'human', 240, 'العفو، سعيد بخدمتك.', "You're welcome, happy to help."],
      ]),
    },
    {
      id: 'conv-mohammed',
      channel: 'telegram',
      customer: {
        name: localized('محمد السالم', 'Mohammed Alsalem'),
        handle: '@mohammed_salim',
      },
      state: CONVERSATION_STATES.CLOSED,
      handoverReason: localized(
        'استفسار عن سياسة الاسترجاع',
        'Asked about the return policy',
      ),
      assignedTo: AGENT_NAME,
      messages: createMessages(now, [
        [
          'mohammed-1',
          'customer',
          1560,
          'ما هي مدة الاسترجاع؟',
          'What is the return window?',
        ],
        [
          'mohammed-2',
          'bot',
          1559,
          'يمكنك إرجاع المنتجات خلال 14 يومًا من الاستلام بشرط بقائها بحالتها الأصلية.',
          "You can return products within 14 days of delivery as long as they're in original condition.",
        ],
        [
          'mohammed-3',
          'customer',
          1500,
          'وهل الاسترجاع يشمل المنتجات المخفضة؟',
          'Does that include sale items?',
        ],
        [
          'mohammed-4',
          'human',
          1490,
          'المنتجات المخفضة قابلة للاستبدال فقط خلال 7 أيام، ولا تشملها الاسترجاع النقدي.',
          "Sale items can be exchanged within 7 days only and aren't eligible for cash refunds.",
        ],
        ['mohammed-5', 'customer', 1450, 'واضح، شكرًا.', 'Got it, thanks.'],
        [
          'mohammed-6',
          'human',
          1440,
          'أهلًا بك دائمًا. تم إغلاق المحادثة، ويمكنك تقييم الخدمة عبر الرابط المرسل.',
          "You're always welcome. The chat is now closed, and you can rate the service via the link sent.",
        ],
      ]),
    },
    {
      id: 'conv-fahad',
      channel: 'whatsapp',
      customer: {
        name: localized('فهد الدوسري', 'Fahad Aldosari'),
        handle: '+966 59 773 4501',
      },
      state: CONVERSATION_STATES.CLOSED,
      handoverReason: null,
      assignedTo: null,
      messages: createMessages(now, [
        ['fahad-1', 'customer', 2882, 'هل وصل طلبي؟', 'Has my order arrived?'],
        [
          'fahad-2',
          'bot',
          2881,
          'طلبك رقم 4701 تم تسليمه اليوم الساعة 2 ظهرًا.',
          'Order 4701 was delivered today at 2 PM.',
        ],
        ['fahad-3', 'customer', 2880, 'ممتاز، شكرًا.', 'Great, thanks.'],
        ['fahad-4', 'bot', 2879, 'شكرًا لتواصلك معنا.', 'Thanks for reaching out.'],
      ]),
    },
  ];

  return withContactDetails(conversations, now);
}
