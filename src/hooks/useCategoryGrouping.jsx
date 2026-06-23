/**
 * This object contains all the specific mapping rules for each category.
 * It defines how subcategories are grouped and titled in the UI.
 */
const categoryMappings = {
    'Graphics Design': {
      titleMap: {
        'logo': 'Logo & Brand Identity',
        'web': 'Web & App Design',
        'books': 'Books & eBooks',
        'architecture': 'Architecture & Building Design',
        'art': 'Art & Illustration',
        'print': 'Print Design',
        'product_design': 'Product & Gaming',
        'visual': 'Visual Design',
        'marketing': 'Marketing Design',
        'fashion': 'Fashion & Merchandise',
        '3d': '3D Design',
      },
      keywords: {
        'logo': ['logo', 'brand', 'business cards', 'stationery', 'logo maker'],
        'web': ['website', 'app', 'ux', 'landing page'],
        'books': ['book', 'ebook', 'book cover', 'book layout', 'children book illustration', 'comic book illustration'],
        'architecture': ['architecture', 'landscape', 'interior', 'building engineering', 'lighting design'],
        'art': ['illustration', 'portraits', 'caricatures', 'cartoons', 'comics', 'storyboards', 'album cover'],
        'print': ['print', 'brochure', 'flyer', 'poster', 'catalog', 'menu'],
        'product_design': ['product', 'game', 'character', 'industrial', 'graphics for streamers'],
        'visual': ['image editing', 'presentation', 'infographic', 'resume', 'vector tracing'],
        'marketing': ['social media', 'email', 'web banners', 'signage'],
        'fashion': ['fashion', 't-shirts', 'jewelry', 'merchandise'],
        '3d': ['3d design', '3d architecture', '3d industrial design', '3d fashion garment', '3d printing characters', '3d landscape', '3d game art', '3d jewelry design'],
      }
    },
    'Programming & Tech': {
      titleMap: {
        'webdev': 'Website Development',
        'lang': 'Languages & Frameworks',
        'aidev': 'AI Development',
        'vibecoding': 'Vibe Coding',
        'mobile_dev': 'Mobile App Development',
        'chatbot': 'Chatbot Development',
        'game': 'Game Development',
        'cloud': 'Cloud & Cybersecurity',
        'software': 'Software Development',
        'blockchain': 'Blockchain & Cryptocurrency',
        'misc_tech': 'Miscellaneous',
        'support': 'Support & IT',
        'machinelearning': 'Machine Learning',
      },
      keywords: {
        'webdev': ['business websites', 'web development', 'e-commerce development', 'custom websites', 'landing pages', 'dropshipping websites', 'website platforms', 'wordpress', 'shopify', 'wix', 'webflow', 'bubble', 'website maintenance', 'website customization', 'bug fixes', 'backup & migration', 'speed optimization'],
        'lang': ['python', 'react', 'java', 'react native', 'flutter'],
        'aidev': ['ai websites & software', 'ai mobile apps', 'ai integrations', 'ai automations & agents', 'ai fine-tuning', 'ai technology consulting'],
        'vibecoding': ['vibe coding', 'development & mvp', 'troubleshooting & improvements', 'deployments & devops'],
        'mobile_dev': ['cross-platform development', 'android app development', 'ios app development', 'mobile app maintenance'],
        'chatbot': ['ai chatbot', 'rules based chatbot'],
        'game': ['unreal engine', 'unity developers', 'roblox', 'fivem'],
        'cloud': ['cloud computing', 'devops engineering', 'cybersecurity'],
        'software': ['web applications', 'automations & workflows', 'apis & integrations', 'databases', 'qa & review', 'user testing', 'let us manage your project'],
        'blockchain': ['blockchain & cryptocurrency', 'decentralized apps (dapps)', 'cryptocurrencies & tokens'],
        'misc_tech': ['miscellaneous'],
        'support': ['electronics engineering', 'support & it'],
        'machinelearning': ['machine learning', 'data tagging & annotation', 'convert files'],
      }
    },
    'Digital Marketing': {
        titleMap: {
            'seo': 'Search',
            'social': 'Social',
            'channel': 'Channel Specific',
            'methods': 'Methods & Techniques',
            'scale': 'Scale Your Marketing With AI',
            'analytics': 'Analytics & Strategy',
            'industry_marketing': 'Industry & Purpose-Specific',
        },
        keywords: {
            'seo': ['search engine optimization', 'generative engine optimization', 'search engine marketing', 'local seo', 'e-commerce seo', 'video seo'],
            'social': ['social media marketing', 'paid social media', 'social commerce', 'influencer marketing', 'online communities'],
            'channel': ['tiktok shop', 'facebook ads campaign', 'instagram marketing', 'youtube promotion', 'google sem', 'shopify marketing'],
            'methods': ['video marketing', 'e-commerce marketing', 'email marketing', 'email automations', 'marketing automation', 'guest posting', 'affiliate marketing', 'display advertising', 'public relations', 'crowdfunding', 'text message marketing'],
            'scale': ['ai marketing prompt strategy', 'brand personality design', 'email marketing personalization', 'ai-powered campaign management', 'ai-powered ad bidding & automation'],
            'analytics': ['marketing strategy', 'marketing concepts & ideation', 'conversion rate optimization', 'conscious branding & marketing', 'web analytics', 'marketing advice', 'let us manage your project'],
            'industry_marketing': ['music promotion', 'podcast marketing', 'mobile app marketing', 'book & ebook marketing', 'self-publish your book'],
        }
    },
    'Video Editing & Animation': {
        titleMap: {
            'editing_video': 'Editing & Post-Production',
            'presenter': 'Presenter Videos',
            'filmed': 'Filmed Video Production',
            'explainer': 'Explainer Videos',
            'animation': 'Animation',
            'motion': 'Motion Graphics',
            'product_video': 'Product Videos',
            'aivideo': 'AI Video',
            'misc_video': 'Miscellaneous',
            'streaming_video': 'Virtual & Streaming Avatars',
        },
        keywords: {
            'editing_video': ['video editing', 'visual effects', 'intro & outro videos', 'video repurposing', 'video templates editing', 'subtitles & captions', 'social & marketing videos', 'video ads & commercials', 'social media videos', 'music videos', 'slideshow videos'],
            'presenter': ['presenter videos', 'ugc videos', 'tiktok ugc videos', 'instagram ugc videos', 'spokesperson videos'],
            'filmed': ['videographers', 'filmed video production'],
            'explainer': ['animated explainers', 'live action explainers', 'screencasting videos', 'elearning video production', 'crowdfunding videos'],
            'animation': ['character animation', 'animated gifs', 'animation for kids', 'animation for streamers', 'rigging', 'nft animation'],
            'motion': ['logo animation', 'lottie & web animation', 'text animation'],
            'product_video': ['3d product animation', 'e-commerce product videos', 'corporate videos', 'app & website previews'],
            'aivideo': ['ai ugc', 'ai video art', 'ai videography', 'ai music videos', 'ai video avatars'],
            'misc_video': ['virtual & streaming avatars', 'article to video', 'game trailers', 'game recordings & guides', 'meditation videos', 'real estate promos', 'book trailers', 'video advice', 'other'],
            'streaming_video': ['virtual & streaming avatars'],
        }
    },
    'Writing & Translation': {
        titleMap: {
            'content_writing': 'Content Writing',
            'editing_writing': 'Editing & Critique',
            'book': 'Book & eBook Publishing',
            'career': 'Career Writing',
            'business_writing': 'Business & Marketing Copy',
            'misc_writing': 'Miscellaneous',
            'translation': 'Translation & Transcription',
            'industry_writing': 'Industry Specific Content',
        },
        keywords: {
            'content_writing': ['articles & blog posts', 'content strategy', 'website content', 'scriptwriting', 'creative writing', 'podcast writing', 'speechwriting', 'research & summaries', 'find an expert writer'],
            'editing_writing': ['proofreading & editing', 'academic support', 'ai content editing', 'writing advice'],
            'book': ['book & ebook writing', 'book editing', 'beta reading', 'books & literature translation', 'self-publish your book'],
            'career': ['resume writing', 'cover letters', 'linkedin profiles', 'job descriptions'],
            'business_writing': ['brand voice & tone', 'business names & slogans', 'case studies', 'product descriptions', 'ad copy', 'sales copy', 'email copy', 'social media copywriting', 'press releases', 'ux writing'],
            'misc_writing': ['elearning content development', 'technical writing', 'handwriting'],
            'translation': ['translation', 'localization', 'transcription', 'interpretation'],
            'industry_writing': ['business, finance & law', 'health & medical', 'internet & technology', 'news & politics', 'marketing', 'real estate'],
        }
    },
    'Music & Audio': {
        titleMap: {
            'production': 'Music Production & Writing',
            'audioeng': 'Audio Engineering & Post Production',
            'voice': 'Voice Over & Narration',
            'streaming_audio': 'Streaming & Audio',
            'sound': 'Sound Design',
            'lessons': 'Lessons & Transcriptions',
        },
        keywords: {
            'production': ['music producers', 'composers', 'singers & vocalists', 'session musicians', 'songwriters', 'jingles & intros', 'custom songs'],
            'audioeng': ['mixing & mastering', 'audio editing', 'vocal tuning'],
            'voice': ['24hr turnaround', 'female voice over', 'male voice over', 'french voice over', 'german voice over'],
            'streaming_audio': ['podcast production', 'audiobook production', 'audio ads production', 'voice synthesis & ai', 'djing', 'dj drops & tags', 'dj mixing', 'remixing'],
            'sound': ['sound design', 'meditation music', 'audio logo & sonic branding', 'custom patches & samples', 'audio plugin development'],
            'lessons': ['online music lessons', 'music transcription', 'music & audio advice'],
        }
    },

  'Business & Finance': {
    titleMap: {
        'formation': 'Business Formation & Consulting',
        'operations': 'Operations & Management',
        'legal': 'Legal Services',
        'sales': 'Sales & Customer Care',
        'data_business': 'Data & Business Intelligence',
        'misc_business': 'Miscellaneous',
        'accounting': 'Accounting Services',
        'corporate': 'Corporate Finance',
        'tax': 'Tax Consulting',
        'planning': 'Financial Planning & Analysis',
        'wealth': 'Personal Finance & Wealth Management',
        'fundraising': 'Fundraising',
        'banking': 'Banking',
    },
    keywords: {
        // Business Formation & Consulting
        'formation': [
            'business consulting',
            'business plans & strategy',
            'market research & analysis',
            'branding & identity',
            'startup support',
            'grant consulting',
            'investment & portfolio management',
            'financial education & coaching',
            'ESG & sustainable finance',
            'corporate governance & advisory'
        ],

        // Operations & Management
        'operations': [
            'business automation',
            'tools & software management',
            'startup support',
            'process improvement',
            'project management',
            'virtual assistant',
            'supply chain management',
            'event management'
        ],

        // Legal Services
        'legal': [
            'intellectual property management',
            'legal documents & contracts',
            'legal research',
            'general legal advice',
            'compliance consulting',
            'regulatory advisory'
        ],

        // Sales & Customer Care
        'sales': [
            'sales',
            'customer experience management',
            'lead generation',
            'go-to-market strategy',
            'call center & calling',
            'customer care',
            'CRM setup & management'
        ],

        // Data & Business Intelligence
        'data_business': [
            'data visualization',
            'data analytics',
            'data scraping',
            'market intelligence',
            'business intelligence reports'
        ],

        // Accounting Services
        'accounting': [
            'financial planning & analysis',
            'tax consulting & filing',
            'risk management & compliance',
            'corporate finance services',
            'loans & credit consulting',
            'fintech & digital banking',
            'crowdfunding & fundraising',
            'wealth management & personal finance',
            'bookkeeping',
            'payroll management',
            'audit support'
        ],

        // Corporate Finance
        'corporate': [
            'due diligence',
            'valuation',
            'mergers & acquisitions advisory',
            'corporate finance strategy',
            'capital structure consulting'
        ],

        // Tax Consulting
        'tax': [
            'tax returns',
            'tax identification services',
            'tax planning',
            'tax compliance',
            'tax exemptions',
            'corporate tax advisory'
        ],

        // Financial Planning & Analysis
        'planning': [
            'budgeting and forecasting',
            'financial modeling',
            'cost analysis',
            'stock analysis',
            'scenario planning',
            'risk assessment'
        ],

        // Personal Finance & Wealth Management
        'wealth': [
            'personal budget management',
            'investments advisory',
            'online trading lessons',
            'retirement advisory',
            'financial coaching',
            'insurance advisory',
            'estate planning'
        ],

        // Fundraising
        'fundraising': [
            'investors sourcing',
            'funding pitch presentations',
            'fundraising consultation',
            'crowdfunding campaigns'
        ],

        // Banking
        'banking': [
            'mortgage advisory',
            'loan advisory',
            'credit score advisory',
            'bank account opening',
            'financial institution consulting'
        ],

        // Miscellaneous
        'misc_business': [
            'cryptocurrency & blockchain finance',
            'e-commerce business'
        ]
    }
},


   
    'AI Service': {
      titleMap: {
        'development_ai': 'AI Development',
        'data_ai': 'Data',
        'artists': 'AI Artists',
        'business_ai': 'AI for Businesses',
        'video_ai': 'AI Video',
        'audio_ai': 'AI Audio',
        'content_ai': 'AI Content'
      },
      keywords: {
        'development_ai': ['mobile app', 'website', 'software', 'chatbot', 'integration', 'automation', 'agent', 'fine-tuning', 'technology consulting'],
        'data_ai': ['data science', 'machine learning', 'ml', 'data analytics', 'data visualization'],
        'artists': ['avatar design', 'comfyui', 'image editing', 'midjourney', 'stable diffusion', 'art services'],
        'business_ai': ['consulting', 'strategy', 'lessons'],
        'video_ai': ['music videos', 'video art', 'video avatars', 'ugc'],
        'audio_ai': ['voice synthesis', 'text to speech'],
        'content_ai': ['content editing', 'writing prompts']
      }
    }
};

/**
 * Custom hook to provide sub-category grouping logic.
 */
export const useCategoryGrouping = () => {
  /**
   * Groups sub-categories based on predefined keywords and titles.
   * @param {object} category - The parent category object.
   * @param {Array<object>} subs - The list of sub-category objects to group.
   * @returns {object} - An object where keys are group names and values are objects
   *                     containing a title and an array of sub-category items.
   */
  const groupSubCategories = (category, subs) => {
    const categoryConfig = categoryMappings[category.name];

    if (!categoryConfig) {
      return { miscellaneous: { title: 'Miscellaneous', items: subs } };
    }
    
    const { titleMap, keywords } = categoryConfig;
    const groups = {};

    const safeSubs = Array.isArray(subs) ? subs : [];

    safeSubs.forEach(sub => {
      const subNameLower = sub.name.toLowerCase();
      let assignedGroup = null;

      for (const group in keywords) {
        if (keywords[group].some(keyword => subNameLower.includes(keyword.toLowerCase()))) {
          assignedGroup = group;
          break;
        }
      }

      if (!assignedGroup) {
        assignedGroup = Object.keys(keywords).find(k => k.startsWith('misc') || k === 'miscellaneous') || 'miscellaneous';
      }
      
      if (!groups[assignedGroup]) {
        groups[assignedGroup] = {
          title: titleMap[assignedGroup] || 'Miscellaneous',
          items: []
        };
      }
      groups[assignedGroup].items.push(sub);
    });

    return groups;
  };

  return { groupSubCategories };
};