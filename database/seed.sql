-- ─────────────────────────────────────────────────────
-- Seed Data for Development
-- ─────────────────────────────────────────────────────

-- Insert sample FAQs
INSERT INTO public.faqs (team_id, question, answer, category, tags, times_used)
SELECT
  t.id,
  q.question,
  q.answer,
  q.category,
  q.tags,
  q.times_used
FROM public.teams t
CROSS JOIN (
  VALUES
    ('How do I reset my password?', 'Go to Settings > Security > Reset Password. You will receive an email with instructions to reset your password within 5 minutes.', 'account', ARRAY['password', 'security'], 234),
    ('What payment methods do you accept?', 'We accept Visa, Mastercard, American Express, PayPal, and Apple Pay. All payments are processed securely through Stripe.', 'billing', ARRAY['payment', 'billing'], 189),
    ('How long does shipping take?', 'Standard shipping takes 5-7 business days. Express shipping takes 2-3 business days. International shipping varies by location.', 'shipping', ARRAY['shipping', 'delivery'], 156),
    ('Can I change my subscription plan?', 'Yes, you can upgrade or downgrade at any time from your billing settings. Changes take effect on your next billing cycle.', 'billing', ARRAY['subscription', 'plan'], 98),
    ('How do I cancel my account?', 'You can cancel your account from Settings > Billing > Cancel Subscription. Your data will be available for 30 days after cancellation.', 'account', ARRAY['cancellation', 'account'], 67)
) AS q(question, answer, category, tags, times_used)
WHERE t.id = (SELECT id FROM public.teams LIMIT 1)
ON CONFLICT DO NOTHING;

-- Insert sample knowledge documents
INSERT INTO public.knowledge_documents (team_id, title, content, category, tags)
SELECT
  t.id,
  d.title,
  d.content,
  d.category,
  d.tags
FROM public.teams t
CROSS JOIN (
  VALUES
    ('Product Setup Guide', 'Welcome to our platform! This guide will walk you through setting up your account, configuring your first project, and getting started with our API. Follow these steps:\n\n1. Create your account\n2. Verify your email\n3. Complete your profile\n4. Create your first project\n5. Configure API keys\n6. Test the integration', 'guide', ARRAY['setup', 'getting-started']),
    ('Shipping Policy', 'Our shipping policy covers both domestic and international orders. Domestic orders typically arrive within 5-7 business days via USPS or UPS. International orders may take 10-14 business days depending on customs clearance. We offer free shipping on orders over $50.', 'policy', ARRAY['shipping', 'policy']),
    ('API Documentation', 'Our RESTful API provides programmatic access to all platform features. Key endpoints include:\n\n- GET /api/v1/users - List users\n- POST /api/v1/users - Create user\n- GET /api/v1/conversations - List conversations\n- POST /api/v1/messages - Send message\n\nAll API requests require authentication via Bearer token.', 'guide', ARRAY['api', 'development']),
    ('Return and Refund Policy', 'We want you to be satisfied with your purchase. If you are not completely satisfied, you can return most items within 30 days of delivery for a full refund. Items must be in their original condition. Digital products are non-refundable after download.', 'policy', ARRAY['returns', 'refunds'])
) AS d(title, content, category, tags)
WHERE t.id = (SELECT id FROM public.teams LIMIT 1)
ON CONFLICT DO NOTHING;

-- Insert sample conversation data for analytics
INSERT INTO public.daily_stats (team_id, date, conversations_count, messages_count, ai_messages_count, resolved_count, new_customers_count)
SELECT
  t.id,
  d::date,
  floor(random() * 50 + 20)::int,
  floor(random() * 200 + 50)::int,
  floor(random() * 150 + 30)::int,
  floor(random() * 30 + 10)::int,
  floor(random() * 15 + 5)::int
FROM public.teams t
CROSS JOIN generate_series(
  CURRENT_DATE - INTERVAL '30 days',
  CURRENT_DATE,
  '1 day'::interval
) AS d
WHERE t.id = (SELECT id FROM public.teams LIMIT 1)
ON CONFLICT (team_id, date) DO NOTHING;
