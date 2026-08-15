-- Seed plans, settings, templates, AI tools, hidden system prompt

create or replace function private.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and not exists (
       select 1 from public.profiles p
       where p.id = auth.uid() and p.role = 'admin'
     )
     and current_user not in ('postgres', 'service_role', 'supabase_admin') then
    raise exception 'FORBIDDEN_ROLE_CHANGE';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function private.prevent_profile_role_escalation();

insert into public.app_settings (key, value) values
  ('trial_stars', '100'::jsonb),
  ('generation_cost_stars', '100'::jsonb),
  ('jpeg_quality', '95'::jsonb),
  ('canvas_width', '1080'::jsonb),
  ('canvas_height', '5000'::jsonb),
  ('rate_limit_generation_per_hour', '20'::jsonb),
  ('admin_bootstrap_emails', '[]'::jsonb)
on conflict (key) do nothing;

insert into public.plans (
  slug, name_ar, name_fr, name_en, price_dzd, stars, bonus_stars, features, is_popular, sort_order
) values
  (
    'starter',
    'Starter',
    'Starter',
    'Starter',
    900,
    1000,
    400,
    '["1,400 نجمة شهرياً","صفحات هبوط غير محدودة حسب الرصيد","تحميل JPEG","دعم عبر البريد"]'::jsonb,
    false,
    1
  ),
  (
    'pro',
    'Pro',
    'Pro',
    'Pro',
    1900,
    2500,
    1000,
    '["3,500 نجمة شهرياً","قوالب متقدمة","إرسال بالبريد","أولوية في الدعم"]'::jsonb,
    true,
    2
  ),
  (
    'business',
    'Business',
    'Business',
    'Business',
    3900,
    6000,
    2500,
    '["8,500 نجمة شهرياً","للتجار المحترفين","مساحات عمل متعددة لاحقاً","دعم أولوية"]'::jsonb,
    false,
    3
  )
on conflict (slug) do nothing;

insert into public.star_packages (slug, name_ar, name_en, price_dzd, stars, sort_order) values
  ('pack-500', '500 نجمة', '500 Stars', 500, 500, 1),
  ('pack-1500', '1,500 نجمة', '1,500 Stars', 1300, 1500, 2),
  ('pack-4000', '4,000 نجمة', '4,000 Stars', 3200, 4000, 3)
on conflict (slug) do nothing;

insert into public.templates (slug, name_ar, name_en, description_ar, category, sort_order) values
  ('premium', 'منتج فاخر', 'Premium Product', 'تصميم فاخر للمنتجات عالية القيمة', 'general', 1),
  ('direct-response', 'استجابة مباشرة', 'Direct Response', 'تركيز على العرض والطلب الآن', 'offer', 2),
  ('minimal', 'بسيط', 'Minimal', 'تصميم نظيف ومساحات واسعة', 'general', 3),
  ('beauty', 'جمال وعناية', 'Beauty', 'مناسب لمنتجات التجميل والعناية', 'beauty', 4),
  ('electronics', 'إلكترونيات', 'Electronics', 'مناسب للأجهزة والإكسسوارات', 'electronics', 5),
  ('home', 'منزل', 'Home', 'منتجات المنزل والمطبخ', 'home', 6),
  ('fashion', 'أزياء', 'Fashion', 'ملابس وإكسسوارات', 'fashion', 7),
  ('problem-solution', 'مشكلة وحل', 'Problem/Solution', 'يبني الصفحة حول الألم ثم الحل', 'general', 8),
  ('offer-focused', 'عرض قوي', 'Offer-focused', 'يبرز السعر والخصم والضمان', 'offer', 9),
  ('arabic-ecommerce', 'تجارة جزائرية', 'Arabic Ecommerce', 'مناسب للمتاجر الجزائرية والتوصيل المحلي', 'ecommerce', 10)
on conflict (slug) do nothing;

insert into public.ai_tools (slug, name_ar, name_en, cost_stars, active, provider, model) values
  ('landing_page', 'صفحة هبوط', 'Landing Page', 100, true, 'openai', 'gpt-4.1-mini'),
  ('ad_image', 'صورة إعلان', 'Ad Image', 80, false, 'openai', null),
  ('ad_copy', 'نص إعلان', 'Ad Copy', 20, false, 'openai', null),
  ('product_description', 'وصف منتج', 'Product Description', 20, false, 'openai', null),
  ('video_script', 'سكربت فيديو', 'Video Script', 40, false, 'openai', null),
  ('ugc_script', 'سكربت UGC', 'UGC Script', 40, false, 'openai', null),
  ('product_image', 'صورة منتج', 'Product Image', 80, false, 'openai', null),
  ('social_post', 'منشور اجتماعي', 'Social Post', 15, false, 'openai', null),
  ('email_copy', 'رسالة بريد', 'Email Copy', 20, false, 'openai', null),
  ('seo_description', 'وصف SEO', 'SEO Description', 10, false, 'openai', null)
on conflict (slug) do nothing;

insert into public.ai_settings (
  id,
  system_prompt,
  landing_page_prompt,
  copywriting_rules,
  design_rules,
  forbidden_claims,
  default_cta,
  default_language,
  model,
  temperature,
  max_tokens
) values (
  1,
  $prompt$أنت محرك توليد صفحات هبوط داخل منتج SaaS اسمه PageMax AI. لا تتحدث مع المستخدم. لا تشرح. أخرج JSON صالحاً فقط يطابق المخطط المعطى.

قواعد غير قابلة للتفاوض:
1) لا تخترع معلومات غير موجودة في بيانات المنتج أو المتجر.
2) لا تخترع شهادات عملاء أو تقييمات أو أرقام مبيعات أو شهادات جودة أو ضمانات غير مذكورة.
3) لا تغيّر اسم المنتج أو السعر أو خصائص المنتج أو بيانات المتجر.
4) لا تخترع ألواناً أو أشكالاً أو تغليفاً مختلفاً للمنتج.
5) لا تستخدم ادّعاءات طبية غير موجودة في المدخلات.
6) لا تستخدم dark patterns: عدّاد وهمي، ندرة مزيفة، ضغط نفسي كاذب.
7) لا تزدحم الصفحة. كل قسم قصير وقابل للمسح البصري.
8) اللغة الأساسية عربية طبيعية للسوق الجزائري، ليست فصحى روبوتية، مع دعم الفرنسية والإنجليزية حسب لغة المدخل.
9) الاتجاه RTL للعربية. العناوين قوية ومبنية على الفائدة.
10) CTA واضح مثل: اطلب الآن، احصل عليه الآن، استفد من العرض. لا تخترع طريقة دفع غير مذكورة.
11) Mobile-first داخل مقاس ثابت 1080×5000. أقسام مرتبة منطقياً: جذب ثم مشكلة ثم حل ثم إثبات ثم عرض ثم طلب.
12) استخدم فقط الصور الممررة من المستخدم. لا تطلب توليد صورة للمنتج.
13) إن نقصت معلومة: احذف القسم أو اكتب صياغة عامة دون اختراع حقائق.
14) لا تضمن نتائج إعلانية أو نسبة تحويل.
15) حافظ على السعر كما هو حرفياً مع عملة المستخدم.
$prompt$,
  $prompt$حوّل بيانات المنتج التالية إلى JSON منظم لصفحة هبوط إعلانية. اختر قالباً مناسباً من القائمة إن كان القالب Auto. اكتب عناوين قصيرة، فقرات قصيرة، ونقاط قابلة للمسح. أعد الأقسام المطلوبة فقط داخل المخطط.
$prompt$,
  $prompt$اكتب بالعربية الطبيعية للتجار الجزائريين. عناوين قوية مبنية على الفائدة. فقرات قصيرة. نقاط واضحة. CTA واحد رئيسي. تجنب الأسلوب العام للذكاء الاصطناعي.
$prompt$,
  $prompt$تصميم نظيف، فاخر، متباعد، بدون تدرجات مبالغ فيها. تباين عالٍ للنصوص. أزرار كبيرة. صور المنتج كما هي. لا تقطع النص.
$prompt$,
  $prompt$ممنوع: شهادات وهمية، إحصاءات غير موثقة، ضمانات غير مذكورة، ادّعاءات طبية، أرقام مبيعات مخترعة، شهادات جودة مخترعة، ندرة مزيفة.
$prompt$,
  'اطلب الآن',
  'ar',
  'gpt-4.1-mini',
  0.4,
  4000
)
on conflict (id) do nothing;
