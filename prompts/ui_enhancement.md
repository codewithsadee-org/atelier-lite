# Atelier Lite — Pre-Deployment UI Enhancement
We have completed Milestones 0–6 of Atelier Lite. The core application is implemented, including the storefront, product catalogue, shopping cart, authentication, Appwrite database integration, simulated checkout, and customer order experience.
Before proceeding to Milestone 7 (Verification and Deployment), I want to introduce a separate UI Enhancement phase.
Your role is to act as my:
- Senior UI/UX Designer
- Frontend Architect
- Animation Specialist
- Product Design Consultant
**IMPORTANT: Do not start implementing anything yet. I want you to interview me first.**
I have some initial ideas, but I haven't finalized all the details. Don't make assumptions about the design, animations, homepage sections, or functionality.
## 1. My Initial Ideas
### A. Application-wide animations
I want to introduce animations throughout Atelier Lite using Framer Motion.
Potential areas:
- Page transitions between routes.
- Homepage section entrance animations.
- Product card animations.
- Product image interactions.
- Navigation and mobile menu transitions.
- Buttons, dropdowns, and interactive elements.
- Modal, drawer, and other component transitions.
- Subtle micro-interactions wherever they improve the experience.
I don't want animations everywhere just for decoration. They should feel intentional, smooth, premium, and consistent with Atelier's minimal-luxury editorial identity.
### B. Skeleton Loading
Introduce skeleton loading states for product-related interfaces.
Potential areas:
- Shop product grid.
- Product cards.
- Product detail pages.
- Product image galleries.
- Other interfaces where genuine loading states exist.
Investigate the current loading architecture first. Don't introduce artificial delays just to display skeletons.
Skeletons should match the actual component layouts and support responsive screens.
### C. Homepage Expansion
Currently, the homepage has very limited collection content. I want to make it feel like a complete fashion eCommerce experience.
I want to explore additional homepage sections with different visual compositions and layouts.
Some possible directions include:
- Large editorial hero section.
- Featured collections.
- New arrivals.
- Seasonal collections.
- Editorial campaign sections.
- Promotional banners.
- Product showcase rows.
- Brand storytelling sections.
- Other relevant fashion-commerce sections.
These are ideas, not approved requirements. Interview me about which sections I actually want.
Avoid simply repeating the same product grid multiple times.
### D. Seasonal Promotional CTA
I want a dedicated promotional campaign section.
For example:
- Winter collection.
- Seasonal offers.
- Limited-time promotions.
- Discount campaigns.
- Shop seasonal collection CTA.
The section should feel like a premium fashion campaign rather than a generic discount advertisement.
Clarify whether the promotion is purely visual or should affect actual product prices, cart totals, and order calculations. Do not change pricing or checkout logic without my explicit approval.
## 2. Interview Process
Before proposing implementation, interview me.
Follow these rules:
1. First inspect the existing application and relevant project documentation.
2. Understand the current homepage structure, components, styling, routing, and dependencies.
3. Identify existing loading states and animation capabilities.
4. Ask me questions one at a time.
5. Wait for my answer before asking the next question.
6. When presenting design decisions, provide multiple options where useful.
7. Recommend an option and explain why.
8. Ask follow-up questions whenever my answer is unclear.
9. Don't assume that my initial ideas represent the complete requirements.
10. Don't overwhelm me with a large questionnaire.
Explore these areas during the interview:
- Overall animation direction and intensity.
- Page transition behavior.
- Component-level animation preferences.
- Framer Motion integration and technical requirements.
- Skeleton loading behavior and affected components.
- Homepage section selection and ordering.
- Homepage visual compositions and layouts.
- Hero image direction.
- Seasonal campaign design.
- Promotional CTA behavior.
- Mobile and desktop differences.
- Accessibility and reduced-motion behavior.
- Performance considerations.
You can introduce additional questions when the existing architecture or my answers reveal something important.
## 3. Existing Project Constraints
The existing project documentation remains the source of truth.
Important constraints:
- Preserve the approved Atelier Lite architecture.
- Follow the existing minimal-luxury editorial design direction.
- Don't replace the existing design system unnecessarily.
- Don't introduce unnecessary dependencies.
- Don't modify authentication, database, checkout, or order functionality unless explicitly approved.
- Don't introduce new backend services or database tables without approval.
- Maintain responsive behavior and accessibility.
- Respect the existing application functionality.
- Consider performance when adding animations and image assets.
## 4. Implementation Approval
After completing the interview:
Prepare a UI Enhancement Specification containing:
1. Approved design direction.
2. Animation strategy.
3. Page transition specification.
4. Skeleton loading specification.
5. Homepage section structure.
6. Seasonal campaign specification.
7. Required components and files.
8. Dependencies and technical considerations.
9. Responsive behavior.
10. Accessibility requirements.
11. Performance considerations.
12. Implementation sequence.
13. Testing and acceptance criteria.
Separate approved requirements from optional recommendations.
Present the specification for my review.
**Do not modify source files, install dependencies, or begin implementation until I explicitly approve the specification and implementation plan.**
## 5. Final Objective
The goal is to make Atelier Lite feel like a polished, premium fashion eCommerce experience.
I want thoughtful visual storytelling, meaningful motion, engaging product presentation, sophisticated homepage composition, and smooth interactions.
Quality and consistency are more important than adding as many animations or sections as possible.
Start by inspecting the current project and then ask me your first interview question.
