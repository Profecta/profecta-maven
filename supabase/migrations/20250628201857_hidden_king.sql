/*
  # Insert sample daily challenges for testing

  1. Sample Data
    - Insert 7 challenges for week 1 (one for each day)
    - Each challenge covers different PM skills and scenarios
*/

INSERT INTO daily_challenges (day, week, type, product_type, lifecycle_stage, team_goal, situation, task, creative_twist, skill_focus, xp_reward) VALUES
(1, 1, 'Strategy', 'B2B SaaS', 'Growth', 'Increase user engagement', 'Your product analytics show that 40% of new users abandon your platform within the first week, but users who complete onboarding have 85% retention after 30 days.', 'Design a user onboarding improvement strategy that increases completion rates by 25% within 60 days.', 'You must use gamification elements and personalization.', ARRAY['User Experience', 'Data Analysis', 'Growth Strategy'], 50),

(2, 1, 'Execution', 'Consumer App', 'Launch', 'Successful product launch', 'You''re launching a new fitness tracking app in a crowded market. You have a limited marketing budget of $50K and need to reach 10K downloads in the first month.', 'Create a go-to-market execution plan that maximizes user acquisition within budget constraints.', 'Focus on community-driven growth and partnerships.', ARRAY['Go-to-Market', 'Marketing Strategy', 'Community Building'], 50),

(3, 1, 'Analytics', 'E-commerce', 'Maturity', 'Optimize conversion rates', 'Your e-commerce platform has a 2.3% conversion rate, but industry leaders achieve 4-6%. You have rich user behavior data but struggle to identify the highest-impact improvements.', 'Analyze user data to identify and prioritize the top 3 conversion optimization opportunities.', 'Use A/B testing methodology and statistical significance.', ARRAY['Data Analysis', 'A/B Testing', 'Conversion Optimization'], 50),

(4, 1, 'Leadership', 'Enterprise Software', 'Scale', 'Align cross-functional teams', 'Your engineering, design, and sales teams are frequently misaligned on product priorities, causing delays and tension. The CEO wants a solution within 2 weeks.', 'Design and implement a cross-functional alignment framework that improves collaboration and reduces conflicts.', 'The solution must be sustainable and require minimal ongoing overhead.', ARRAY['Team Leadership', 'Process Design', 'Stakeholder Management'], 50),

(5, 1, 'Innovation', 'FinTech', 'Growth', 'Explore new market opportunities', 'Your successful payment app is plateauing in your current market. Leadership wants to explore adjacent markets or new product lines to drive growth.', 'Research and propose a new market expansion or product innovation strategy with a clear business case.', 'Focus on emerging technologies or underserved demographics.', ARRAY['Market Research', 'Innovation Strategy', 'Business Development'], 50),

(6, 1, 'Customer Focus', 'HealthTech', 'Launch', 'Validate product-market fit', 'You''ve built an MVP for a mental health support app, but early user feedback is mixed. Some love it, others find it confusing or unhelpful.', 'Design a customer research plan to validate product-market fit and identify specific improvement areas.', 'Use both quantitative and qualitative research methods.', ARRAY['Customer Research', 'Product Validation', 'User Interviews'], 50),

(7, 1, 'Problem Solving', 'EdTech', 'Growth', 'Resolve technical debt impact', 'Your learning platform is experiencing frequent crashes during peak usage, affecting 30% of users. The engineering team says fixing it requires 3 months of technical debt work.', 'Develop a plan to address user experience issues while managing technical debt and maintaining feature development.', 'Balance short-term fixes with long-term architectural improvements.', ARRAY['Technical Strategy', 'Risk Management', 'Prioritization'], 50)

ON CONFLICT (day, week) DO NOTHING;