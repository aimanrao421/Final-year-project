import { useState } from "react";
import { Link } from "react-router-dom";

const allStories = [
  // ===== PAGE 1 =====
  { id: 1, title: "Best Hand and Foot Whitening Cream in Pakistan", tags: "Beauty, Skin Care", image: "https://www.cosmicherbs.pk/cdn/shop/files/rn-image_picker_lib_temp_d2d0bb8a-312f-4c35-9808-a508d1dad577.png?v=1768056721&width=990", content: "Whitening creams for hands and feet are a must-have in every beauty routine. Pakistan has many options available that provide effective results. Look for ingredients like kojic acid, niacinamide, and vitamin C for best results. Always apply SPF after whitening treatments to protect your skin from sun damage and prevent further darkening." },
  { id: 2, title: "Best Sunscreen Cream for Oily Skin – 2026 Guide", tags: "Beauty, Skin Care", image: "https://www.dermabay.in/cdn/shop/articles/best-sunscreen-for-oily-skin-in-india-2026-guide-2284437.webp?v=1777356610&width=1200", content: "Finding the right sunscreen for oily skin can be challenging. Look for oil-free, matte-finish formulas with SPF 50+. Gel-based and water-based sunscreens work best for oily skin types. Apply 20 minutes before sun exposure and reapply every 2 hours for maximum protection against harmful UV rays." },
  { id: 3, title: "Cleanser vs Face Wash: What's the Real Difference?", tags: "Beauty, Skin Care", image: "https://media.licdn.com/dms/image/v2/D4D12AQGtfKsyyLNV3A/article-cover_image-shrink_720_1280/B4DZXh9X1IGkAI-/0/1743252718021?e=2147483647&v=beta&t=M7XukZu56-Z12aMfMzDtg_ichiAPCNRZj40p6OJlMcU", content: "Cleansers and face washes both clean your skin but work differently. Cleansers are gentle, cream-based products that remove makeup and impurities without stripping natural oils. Face washes are foaming products that provide a deeper clean. Choose based on your skin type — dry skin benefits from cleansers while oily skin may prefer face washes." },
  { id: 4, title: "What to Expect During Your First Keratin Treatment", tags: "Makeup & Hair", image: "https://img.freepik.com/free-photo/beautiful-hair-process-keratin-treatment_23-2149332441.jpg", content: "Keratin treatment can transform frizzy, unmanageable hair into silky smooth locks. The process takes 2-4 hours depending on hair length. After the treatment, avoid washing your hair for 72 hours. Results last 3-6 months with proper care using sulfate-free shampoos and conditioners." },
  { id: 5, title: "Hair Fall in Winter: Why It Happens and How to Stop It", tags: "Makeup & Hair", image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800", content: "Winter hair fall is a common concern for many women. The dry, cold air reduces moisture in the scalp leading to breakage and shedding. Increase your water intake, use a deep conditioning mask weekly, and switch to sulfate-free shampoos. Hot oil massages with coconut or olive oil help restore moisture and reduce hair fall." },
  { id: 6, title: "What's The Difference Between BB and CC Cream?", tags: "Beauty, Skin Care", image: "https://www.forever52.in/cdn/shop/articles/CC-Cream_9f95b555-da18-454e-80ee-7a3227229cd1.png?v=1779699303&width=1780", content: "BB cream (Beauty Balm) provides light coverage with skincare benefits like hydration and SPF. CC cream (Color Correcting) focuses on evening out skin tone and covering redness or discoloration. BB cream is better for daily natural looks while CC cream is ideal for covering specific skin concerns." },
  { id: 7, title: "Hair Oiling for Hair Growth: How to Do It the Right Way", tags: "Makeup & Hair", image: "https://images.unsplash.com/photo-1620331311520-246422fd82f9?w=800", content: "Regular hair oiling promotes growth, adds shine, and reduces breakage. Warm the oil slightly before applying for better absorption. Massage in circular motions to stimulate blood circulation in the scalp. Leave the oil for at least 2 hours or overnight for best results." },
  { id: 8, title: "Face Wax Side Effects & How to Avoid Them", tags: "Beauty, Skin Care", image: "https://spinsalon.in/wp-content/uploads/2025/10/Blogspinsalon_Face-Waxing-vs-Shaving-Whats-Better-for-Your-Skin-1536x864.jpg", content: "Face waxing can sometimes cause redness, irritation, or ingrown hairs if not done correctly. Always do a patch test before waxing. Use cold water to soothe skin after waxing and avoid sun exposure for at least 24 hours. Professional waxing reduces side effects significantly." },
  { id: 9, title: "Post-Workout Beauty Tips: How to Keep Glowing After the Gym", tags: "Beauty", image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800", content: "Working out is great for your health but can affect your skin. Always remove makeup before exercising. After your workout, cleanse your face immediately to remove sweat and bacteria. Use a gentle toner followed by a lightweight moisturizer to keep skin balanced." },
  { id: 10, title: "How to Prepare Your Home for a Beauty Session", tags: "Beauty, Tips", image: "https://www.australianacademyofbeautytherapy.com/wp-content/uploads/2023/11/How-To-Start-A-Home-Beauty-Business_11zon.jpg", content: "When getting a home beauty service, preparation is key. Clear a comfortable space with good lighting. Have a chair and small table ready. Ensure the room is warm and private. Keep water and tissues nearby. Good preparation helps your beautician deliver the best results." },
  { id: 11, title: "Why You Need a Leave-In Conditioner: Secret to Smooth Hair", tags: "Makeup & Hair", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800", content: "Leave-in conditioners are a game-changer for dry, frizzy hair. Unlike rinse-out conditioners, they stay in your hair providing continuous moisture throughout the day. They also protect hair from heat damage and environmental pollution. Apply to damp hair after washing for best results." },
  { id: 12, title: "Vaseline Lip Therapy: Secret to Soft, Smooth, Hydrated Lips", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1599305090598-fe179d501227?w=800", content: "Vaseline is one of the most affordable and effective lip care products. It creates a protective barrier that locks in moisture and prevents chapping. Apply before bed every night for visibly softer lips within a week. Mix with sugar for a DIY lip scrub to remove dead skin cells." },

  // ===== PAGE 2 =====
  { id: 13, title: "Hidden Scalp Problems for Women Who Commute Daily", tags: "Makeup & Hair, Skin Care", image: "https://www.clinikally.com/cdn/shop/articles/The_Importance_of_Scalp_Care_What_Experts_Recommend_for_Healthy_Hair_ceb81eeb-3e57-400f-a61d-3c5e503773d4.jpg?v=1751884930", content: "Daily commuting exposes your scalp to pollution, UV rays, and environmental damage. This can lead to dandruff, itching, and hair fall. Protect your scalp by covering hair during commutes. Use a clarifying shampoo weekly to remove pollutant buildup. Regular scalp massages improve circulation." },
  { id: 14, title: "Top Skincare Ingredients You Should Limit for Healthier Skin", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800", content: "Not all skincare ingredients are created equal. Be cautious with high concentrations of alcohol which can dry out skin. Fragrance, even natural ones, can cause irritation for sensitive skin. Parabens and sulfates are best avoided. Instead, look for gentle alternatives with hyaluronic acid, ceramides, and niacinamide." },
  { id: 15, title: "Flax Seeds Benefits for Hair: Growth, Shine & DIY Masks", tags: "Makeup & Hair, Tips", image: "https://assets.unileversolutions.com/v1/141335122.png", content: "Flax seeds are rich in omega-3 fatty acids and vitamin E, making them excellent for hair health. They promote hair growth, add shine, and reduce breakage. Make a flaxseed gel by boiling seeds in water and straining. Apply to hair as a natural styling gel or leave-in treatment." },
  { id: 16, title: "Amazing Alum Benefits for Skin Whitening and Tightening", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=800", content: "Alum or Phitkari has been used in beauty routines for centuries. It helps tighten pores, control excess oil, and gradually brighten skin tone. Mix alum powder with rosewater to make a toning solution. Apply after cleansing and before moisturizing for best results. Always do a patch test first." },
  { id: 17, title: "Why You Should Use Sulphate-Free Shampoo for Hair Health", tags: "Makeup & Hair", image: "https://cdn.shopify.com/s/files/1/0850/5999/3937/files/new-blog-landscape-1500-x-1000-px_cbe8a235-ce39-4ac3-ab0d-e25c4e04591b_1400x.png?v=1726234353", content: "Sulfates in regular shampoos create foam but strip natural oils from your scalp and hair. This leads to dryness, frizz, and color fading. Sulfate-free shampoos gently clean without causing damage. They are especially beneficial for colored, dry, or chemically treated hair." },
  { id: 18, title: "What is Retinol & How to Use Retinol Serum for Glowing Skin", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800", content: "Retinol is a vitamin A derivative that speeds up skin cell turnover, reducing fine lines, dark spots, and acne. Start with a low concentration (0.025%) and use only at night. Always follow with moisturizer and SPF the next day. Give your skin 4-6 weeks to adjust before seeing results." },
  { id: 19, title: "How to Get Rid of Pimples on Forehead Overnight", tags: "Beauty, Skin Care", image: "https://www.lotus.in/cdn/shop/articles/Salon_Like_Glow_At_Home.jpg?v=1642142344&width=1200", content: "Forehead pimples are often caused by stress, hormones, or hair products. Apply a spot treatment containing salicylic acid or benzoyl peroxide before bed. Ice the area for 2 minutes to reduce swelling. Avoid touching your face and change pillowcases regularly for clearer skin." },
  { id: 20, title: "How to Determine Your Skin Type – A Simple Guide", tags: "Beauty, Skin Care", image: "https://www.skincupid.co.uk/cdn/shop/articles/Blog_Banners_2_55.png?v=1757694087&width=1550", content: "Knowing your skin type is essential for choosing the right products. After washing your face, wait one hour without applying anything. If skin feels tight, you have dry skin. If it's shiny all over, it's oily. Shiny only on the T-zone means combination skin. Normal skin feels balanced and comfortable." },
  { id: 21, title: "Top Beauty Devices You Can Use at Home for Professional Results", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1552046122-03184de85e08?w=800", content: "At-home beauty devices have revolutionized skincare. LED light therapy masks reduce acne and boost collagen. Facial rollers reduce puffiness and improve circulation. Microcurrent devices tone facial muscles. Dermaplaning tools remove dead skin. Invest in quality devices for salon-like results at home." },
  { id: 22, title: "The Truth About Skin Whitening Creams – Safer Alternatives", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800", content: "Many skin whitening creams contain harmful ingredients like mercury and steroids. Instead, look for products with niacinamide, kojic acid, vitamin C, and alpha arbutin which are safe and effective skin brighteners. Always patch test and consult a dermatologist before starting any whitening regimen." },
  { id: 23, title: "Monsoon Skincare Tips for Pakistani Skin Types", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1552693673-1bf958298935?w=800", content: "Monsoon weather brings humidity that can cause breakouts and excess oil production. Switch to a lightweight, water-based moisturizer. Use a gentle foaming cleanser twice daily. Apply clay masks weekly to control oil. Don't skip SPF even on cloudy days as UV rays penetrate clouds." },
  { id: 24, title: "At-Home vs. In-Salon: Which Beauty Services Work Best?", tags: "Beauty, Tips", image: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800", content: "Home beauty services offer convenience and comfort while in-salon services provide a full professional environment. For complex treatments like keratin or highlights, a professional setting is ideal. For regular maintenance like threading, facial, and manicure, home service works perfectly well and saves time." },

  // ===== PAGE 3 =====
  { id: 25, title: "Benefits of Buffing Nails: Why Your Nails Deserve Love", tags: "Beauty, Nails", image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800", content: "Nail buffing removes ridges and creates a smooth surface that makes polish last longer. It also stimulates blood circulation to nail beds promoting healthy growth. Use a four-sided buffer — file, smooth, buff, and shine. Don't buff more than once a month to avoid thinning the nail plate." },
  { id: 26, title: "Keratin vs. Rebonding vs. Protein: Which Is Right for You?", tags: "Makeup & Hair", image: "https://suchehwa.com/wp-content/uploads/2023/06/Before-1-2.jpg", content: "Keratin smooths and reduces frizz while maintaining some natural movement. Rebonding permanently straightens hair using chemicals. Protein treatments strengthen and repair damaged hair without changing texture. Choose based on your hair goals — keratin for manageable hair, rebonding for pin-straight, protein for repair." },
  { id: 27, title: "Summer Scalp Care: Control Hair Fall & Dandruff Fast", tags: "Makeup & Hair", image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800", content: "Summer heat and sweat create an environment where dandruff-causing fungi thrive. Wash hair every other day with an antifungal shampoo. Apply diluted apple cider vinegar to scalp before washing to restore pH balance. Avoid tight hairstyles that trap heat and moisture on the scalp." },
  { id: 28, title: "Best Hair Oils for Every Hair Type in Pakistan", tags: "Makeup & Hair", image: "https://hutch.pk/cdn/shop/articles/Hair-Oil-in-Pakistan_1498x.jpg?v=1741825310", content: "Coconut oil works best for all hair types providing deep moisture and protein protection. Almond oil is lightweight and perfect for fine hair. Castor oil promotes growth and is ideal for thinning hair. Argan oil tames frizz and adds shine to dry, coarse hair. Mix oils for a customized treatment." },
  { id: 29, title: "Chand Raat Beauty Rituals for Last-Minute Glam", tags: "Beauty, Tips", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800", content: "Chand Raat is the perfect time for quick beauty treatments. Start with a brightening face mask while doing a milk and honey foot soak. Shape your eyebrows and apply a deep conditioning hair mask. Finish with fresh henna designs and a quick manicure. Parisa home service can do it all for you!" },
  { id: 30, title: "Signs You're Overdoing Your Skincare Routine", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800", content: "More is not always better when it comes to skincare. Signs of over-doing include persistent redness, increased breakouts, peeling, and sensitivity. Simplify your routine if you experience these issues. Stick to the basics: cleanser, moisturizer, and SPF during the day. Introduce new products one at a time." },
  { id: 31, title: "Sunscreen Guide for Pakistani Weather: What Works?", tags: "Beauty, Skin Care", image: "https://www.mamaorganic.pk/cdn/shop/articles/Everything_You_Need_to_Know_About_Sunscreen_1498x.png?v=1710622618", content: "Pakistani weather demands year-round sun protection due to high UV levels. Choose broad-spectrum SPF 50+ for daily use. Mineral sunscreens with zinc oxide suit sensitive skin. Chemical sunscreens are lightweight for everyday wear. Reapply every 2 hours when outdoors. Tinted sunscreens add coverage too." },
  { id: 32, title: "Desi Home Remedies for Glowing Skin That Actually Work", tags: "Beauty, Skin Care, Tips", image: "https://www.lotus.in/cdn/shop/articles/Salon_Like_Glow_At_Home.jpg?v=1642142344&width=1200", content: "Besan (gram flour) mixed with turmeric and milk is a classic brightening face pack. Multani mitti (Fuller's earth) draws out impurities from pores. Honey and lemon lighten dark spots over time. Rose water as a toner soothes and hydrates. These remedies work best when used consistently over several weeks." },
  { id: 33, title: "How to Do a Spa Day at Home: Complete Guide", tags: "Beauty, Tips", image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800", content: "Create a luxurious spa experience at home without spending a fortune. Start with a warm bath with Epsom salts and essential oils. Follow with a body scrub using sugar and coconut oil. Apply a hair mask and face mask simultaneously. Finish with a relaxing foot soak and manicure. Parisa home services can elevate your experience!" },
  { id: 34, title: "Bridal Makeup Trends 2026 in Pakistan", tags: "Beauty, Makeup", image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800", content: "2026 bridal makeup in Pakistan is all about glowing, dewy skin with a natural finish. Heavy contouring is out — fresh, luminous complexions are in. Soft smoky eyes in warm browns and coppers are trending alongside glossy lips. Traditional gold and deep red remains timeless for Pakistani brides." },
  { id: 35, title: "Eye Care Tips for Women Who Wear Makeup Daily", tags: "Beauty, Makeup", image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800", content: "Daily makeup use requires proper eye care to prevent irritation and premature aging. Always remove eye makeup before bed using micellar water or oil-based remover. Use an eye cream with peptides and caffeine to reduce puffiness and dark circles. Give your eyes makeup-free days to recover and breathe." },
  { id: 36, title: "5 Reasons Your Moisturizer Is Not Working", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800", content: "If your skin still feels dry despite moisturizing, you might be applying it wrong. Apply moisturizer on damp skin immediately after washing to lock in water. You may be using the wrong formula for your skin type. Check for pore-clogging ingredients if you are breaking out. Try layering a serum underneath for better absorption." },

  // ===== PAGE 4 =====
  { id: 37, title: "How to Grow Long, Thick Hair Naturally at Home", tags: "Makeup & Hair", image: "https://images.unsplash.com/photo-1520975916090-3105956dac38?w=800", content: "Long thick hair requires consistent care both internally and externally. Eat protein-rich foods like eggs, lentils, and nuts. Massage scalp daily for 5 minutes to boost blood flow. Trim ends every 6-8 weeks to prevent split ends from traveling up the hair shaft. Deep condition weekly for stronger, thicker strands." },
  { id: 38, title: "Understanding Undertones: How to Find Your Right Foundation Shade", tags: "Beauty, Makeup", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800", content: "Finding the perfect foundation starts with knowing your undertone. Look at the veins on your wrist — blue veins indicate cool undertones, green means warm, and blue-green is neutral. Cool undertones suit pink and beige foundations. Warm undertones look best with yellow and golden shades." },
  { id: 39, title: "Lip Care Routine for Dark, Pigmented Lips", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1599305090598-fe179d501227?w=800", content: "Dark lip pigmentation is caused by sun exposure, smoking, and dehydration. Exfoliate lips with a honey and sugar scrub twice a week. Apply almond oil or vitamin E oil nightly. Use SPF lip balm during the day. Limit dark teas and coffee. Results improve over 4-8 weeks of consistent care." },
  { id: 40, title: "How to Make Your Nail Polish Last Longer — Pro Tips", tags: "Beauty, Nails", image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800", content: "Nail polish chips faster when nails are not properly prepped. Clean nails with acetone before polishing to remove oils. Apply a thin base coat and let it dry completely. Apply two thin layers of color rather than one thick layer. Seal with a top coat and reapply top coat every 2 days to extend longevity." },
  { id: 41, title: "Best Nighttime Skincare Routine for Glowing Morning Skin", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800", content: "Nighttime is when skin repairs itself, making a good routine essential. Double cleanse to remove all makeup and sunscreen. Apply a hydrating toner followed by a vitamin C or retinol serum. Layer a nourishing moisturizer and seal with a face oil. Use a silk pillowcase to reduce friction and prevent sleep lines." },
  { id: 42, title: "The Complete Guide to Pakistani Skin Tones & What Works", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800", content: "Pakistani skin tones range from fair to deep brown with warm or cool undertones. Fair skin needs careful sun protection to prevent burns and dark spots. Wheatish skin glows with warm-toned products. Dark skin benefits from highly pigmented makeup that shows true color. All tones need hydration and SPF daily." },
  { id: 43, title: "How Stress Affects Your Skin and Hair — And How to Fight It", tags: "Beauty, Tips", image: "https://images.unsplash.com/photo-1552693673-1bf958298935?w=800", content: "Stress triggers cortisol production which causes breakouts, dullness, and hair fall. Practice stress management through exercise, meditation, and adequate sleep. Include antioxidant-rich foods like berries and green tea in your diet. A consistent beauty routine itself can be a form of self-care that reduces anxiety." },
  { id: 44, title: "DIY Coffee Scrub for Glowing Skin — Works in 10 Minutes", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=800", content: "Coffee scrubs exfoliate dead skin cells and stimulate circulation giving an instant glow. Mix 2 tablespoons of coffee grounds with 1 tablespoon of coconut oil and a squeeze of lemon. Massage gently on face and body in circular motions for 2 minutes. Rinse thoroughly. Skin will feel soft and look brighter immediately." },
  { id: 45, title: "How to Choose the Right Haircut for Your Face Shape", tags: "Makeup & Hair", image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800", content: "The right haircut can enhance your facial features dramatically. Oval faces suit almost any cut. Round faces look best with layered cuts that add height. Square faces benefit from soft, textured layers around the jaw. Heart-shaped faces look great with chin-length bobs. Long faces suit blunt cuts with side-swept bangs." },
  { id: 46, title: "Eyeliner Styles Guide: Which One Suits Your Eye Shape?", tags: "Beauty, Makeup", image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800", content: "Different eyeliner styles enhance different eye shapes. Almond eyes can pull off any liner style. Hooded eyes look best with a tight-line technique along the upper lash line. Monolid eyes benefit from thick liner. Round eyes look more elongated with a cat-eye flick. Small eyes appear larger with white liner on the waterline." },
  { id: 47, title: "Natural Ways to Remove Tan at Home Quickly", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800", content: "Tan removal does not have to involve harsh chemicals. Tomato juice applied to skin for 15 minutes brightens sun-damaged skin naturally. Potato juice contains catecholase which lightens skin tone. Milk and honey mixed together soothe and brighten. Regular exfoliation speeds up the process by removing tanned dead skin cells." },
  { id: 48, title: "Eid Makeup Look: Step by Step Easy Guide for Everyone", tags: "Beauty, Makeup", image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800", content: "Create a stunning Eid look in simple steps. Start with a moisturizing primer for long-lasting coverage. Apply full-coverage foundation and blend well. Do a bold eye look with gold shimmer eyeshadow and dark kajal. Fill brows and set with clear gel. Apply a deep berry or red lipstick and finish with setting spray." },

  // ===== PAGE 5 =====
  { id: 49, title: "Dry Shampoo Hacks That Will Change Your Hair Routine", tags: "Makeup & Hair", image: "https://www.facettemedicalspa.com/wp-content/uploads/2023/08/dry-shampoo-hacks.png.webp", content: "Dry shampoo is a lifesaver on busy days. Apply it at night before bed so it absorbs oil while you sleep — you will wake up with volume. Use it at roots only and brush through after a few minutes. Baby powder works as a budget-friendly alternative. Dry shampoo also adds texture for better styling." },
  { id: 50, title: "How to Fix Patchy Foundation — Common Mistakes to Avoid", tags: "Beauty, Makeup", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800", content: "Patchy foundation is usually caused by dry skin or improper application. Always moisturize and prime before applying foundation. Use a damp beauty blender rather than a brush for seamless blending. Choose the right formula — powder for oily skin, liquid for dry skin. Set with translucent powder to lock everything in place." },
  { id: 51, title: "How to Take Care of Color-Treated Hair at Home", tags: "Makeup & Hair", image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800", content: "Color-treated hair requires extra care to maintain vibrancy and health. Use sulfate-free shampoo to prevent color fading. Deep condition weekly with a protein-rich mask. Avoid hot water when washing — use lukewarm. Protect hair from sun with UV-protective sprays. Limit heat styling and always use a heat protectant when you do." },
  { id: 52, title: "Guide to Perfect Eyebrows: Shapes, Filling & Grooming", tags: "Beauty, Makeup", image: "https://assets.unileversolutions.com/v1/143205158.jpg", content: "Well-groomed eyebrows frame the face and elevate any makeup look. Determine your ideal brow shape by finding the start, arch, and end points using a pencil. Use light, feathery strokes to fill sparse areas. Set brows with clear gel. Threading every 2-3 weeks keeps shape defined. Avoid over-tweezing as regrowth takes months." },
  { id: 53, title: "10 Beauty Products Every Pakistani Woman Should Own", tags: "Beauty, Tips", image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800", content: "Build a complete beauty kit with these essentials: SPF moisturizer, vitamin C serum, micellar water, kajal, tinted lip balm, brow gel, multani mitti, coconut oil, rosewater toner, and a good quality foundation. These basics cover skincare, makeup, and hair care needs without breaking your budget." },
  { id: 54, title: "How to Reduce Dark Circles Naturally — Tried & Tested Tips", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=800", content: "Dark circles have multiple causes including lack of sleep, dehydration, genetics, and iron deficiency. Apply cold cucumber slices or chilled tea bags for 15 minutes daily. Use an eye cream with caffeine and vitamin K. Get 7-8 hours of sleep and drink 8 glasses of water daily. Color-correcting concealers in peach or orange neutralize dark tones." },
  { id: 55, title: "Manicure at Home: Step-by-Step Professional Guide", tags: "Beauty, Nails", image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800", content: "Achieve a salon-quality manicure at home with the right tools. Remove old polish, soak hands in warm soapy water for 5 minutes. Push back cuticles gently, clip and file nails to desired shape. Buff nail surface lightly. Apply base coat, two layers of color polish, and finish with top coat. Moisturize hands and cuticles." },
  { id: 56, title: "Skin Purging vs. Breakout: How to Tell the Difference", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800", content: "Starting a new skincare product and seeing pimples? It could be purging, not breakout. Purging happens in areas where you usually break out and clears within 4-6 weeks. True breakouts appear in new areas and get worse over time. Purging is caused by active ingredients like retinol and AHAs speeding up cell turnover." },
  { id: 57, title: "Why Pakistani Women Should Add Facial Massage to Their Routine", tags: "Beauty, Skin Care", image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800", content: "Facial massage has been practiced in Asian beauty traditions for centuries. It stimulates lymphatic drainage reducing puffiness. Improves blood circulation giving a natural glow. Helps skincare products absorb deeper into skin layers. Regular massage can tone facial muscles and reduce the appearance of fine lines over time." },
  { id: 58, title: "Complete Pedicure Guide for Soft, Beautiful Feet at Home", tags: "Beauty, Nails", image: "https://media.istockphoto.com/id/1140436562/photo/spa-treatment-and-product-for-female-feet-and-foot-spa-foot-bath-in-bowl-with-tropical.jpg?s=1024x1024&w=is&k=20&c=93QUu0sy09bHfOnE9PR1xXs94p1Le6t7bCbQ51vEfNw=", content: "Beautiful feet require regular care. Soak feet in warm water with Epsom salts for 15 minutes. Use a pumice stone to remove dead skin from heels. Trim and file nails straight across. Push back cuticles and moisturize generously. Apply nail polish and finish with top coat. Repeat weekly for consistently soft, beautiful feet." },
  { id: 59, title: "Hair Braiding Styles for Pakistani Women: Complete Trend Guide", tags: "Makeup & Hair", image: "https://as2.ftcdn.net/v2/jpg/10/37/91/97/1000_F_1037919738_zJiR9aks5nJ39nRKRnIqL6XDbfk77IyI.jpg", content: "Braids are having a major moment in Pakistani fashion. Classic French braids suit traditional looks. Fishtail braids add elegance to evening wear. Box braids work for a modern aesthetic. Dutch braids give a sporty, youthful look. For weddings, intricate braided buns with flowers and jewelry make a stunning statement." },
  { id: 60, title: "Complete Guide to Waxing at Home vs. Professional Waxing", tags: "Beauty, Tips", image: "https://media.istockphoto.com/id/2169711878/photo/asian-female-hair-removal-herself.jpg?s=1024x1024&w=is&k=20&c=cX__4dczSxopGjrdbOzfNWzYvZM3snvNx6pgBGp0w-8=", content: "Home waxing kits have improved greatly but professional waxing still has advantages. Professionals use the right temperature and technique minimizing pain and skin damage. Hard wax for sensitive areas like face and underarms is handled better by professionals. Home kits work fine for legs. For first-timers, always go professional to learn the correct method." },
];

const STORIES_PER_PAGE = 12; // 12 per page = 5 pages for 60 stories

function StoryDetail({ story, onBack }: { story: typeof allStories[0]; onBack: () => void }) {
  // Calculate reading time based on word count
  const wordCount = story.content?.split(" ").length || 0;
  const readingTime = Math.ceil(wordCount / 200); // Average 200 words per minute

  // Generate key takeaways from content
  const generateKeyTakeaways = (content: string) => {
    const sentences = content.split(".").filter(s => s.trim());
    return sentences.slice(0, 3).map(s => s.trim()).filter(s => s.length > 10);
  };

  const keyTakeaways = generateKeyTakeaways(story.content);

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "30px 20px", fontFamily: "Arial, sans-serif" }}>
      {/* Back Button */}
      <button
        onClick={onBack}
        style={{
          background: "none", border: "none", color: "#f97316",
          cursor: "pointer", fontSize: "15px", fontWeight: "bold",
          marginBottom: "25px", padding: 0,
          display: "flex", alignItems: "center", gap: "5px"
        }}
      >
        ← Back to Stories
      </button>

      {/* Story Image */}
      <img
        src={story.image}
        alt={story.title}
        style={{ width: "100%", height: "400px", objectFit: "cover", borderRadius: "12px", marginBottom: "30px" }}
      />

      {/* Metadata Bar */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        paddingBottom: "20px", borderBottom: "1px solid #efe5e0", marginBottom: "25px", flexWrap: "wrap", gap: "15px"
      }}>
        <div>
          <span style={{
            backgroundColor: "#fff7ed", color: "#f97316",
            padding: "6px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold"
          }}>
            {story.tags}
          </span>
        </div>
        <div style={{ display: "flex", gap: "20px", fontSize: "13px", color: "#999" }}>
          <span>⏱️ {readingTime} min read</span>
          <span>📅 {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Title */}
      <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#1a1a1a", margin: "0 0 20px 0", lineHeight: "1.4" }}>
        {story.title}
      </h1>

      {/* Author Info */}
      <div style={{
        display: "flex", alignItems: "center", gap: "12px", marginBottom: "30px", paddingBottom: "20px", borderBottom: "1px solid #efe5e0"
      }}>
        <div style={{
          width: "48px", height: "48px", borderRadius: "50%",
          backgroundColor: "#f97316", display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontSize: "20px", fontWeight: "bold"
        }}>
          P
        </div>
        <div>
          <p style={{ margin: "0 0 4px 0", fontWeight: "bold", color: "#333" }}>Parisa Beauty Team</p>
          <p style={{ margin: 0, fontSize: "12px", color: "#999" }}>Beauty & Wellness Expert</p>
        </div>
      </div>

      {/* Main Content */}
      <p style={{ fontSize: "16px", color: "#555", lineHeight: "1.9", marginBottom: "25px" }}>
        {story.content}
      </p>

      {/* Key Takeaways */}
      {keyTakeaways.length > 0 && (
        <div style={{
          backgroundColor: "#f9f5f1", borderLeft: "4px solid #f97316",
          padding: "20px", borderRadius: "8px", marginBottom: "30px"
        }}>
          <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#333", margin: "0 0 15px 0" }}>
            ✨ Key Takeaways
          </h3>
          <ul style={{ margin: 0, paddingLeft: "20px", color: "#555" }}>
            {keyTakeaways.map((takeaway, idx) => (
              <li key={idx} style={{ marginBottom: "8px", fontSize: "14px", lineHeight: "1.6" }}>
                {takeaway}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Pro Tips Box */}
      <div style={{
        backgroundColor: "#fff0e6", borderRadius: "10px",
        padding: "20px", border: "1px solid #ffe5d0", marginBottom: "25px"
      }}>
        <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#d97706", margin: "0 0 12px 0" }}>
          💡 Pro Tip
        </h3>
        <p style={{ margin: 0, color: "#9a3412", fontSize: "14px", lineHeight: "1.6" }}>
          Consistency is key when implementing beauty tips. Results usually show up within 2-4 weeks of regular practice.
        </p>
      </div>

      {/* Engagement CTA Box */}
      <div style={{
        backgroundColor: "#fff9f5", borderRadius: "10px",
        padding: "20px", border: "1px solid #ffe5d0", marginBottom: "25px"
      }}>
        <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#9a3412", margin: "0 0 12px 0" }}>
          💆 Ready to Get Professional Services?
        </h3>
        <p style={{ margin: "0 0 15px 0", color: "#555", fontSize: "14px", lineHeight: "1.6" }}>
          Parisa Salon brings professional beauty services to your doorstep. Get expert advice and personalized treatments from certified beauticians.
        </p>
        <Link
          to="/services"
          style={{
            backgroundColor: "#f97316", color: "#fff",
            padding: "12px 24px", borderRadius: "20px",
            textDecoration: "none", fontSize: "14px", fontWeight: "bold",
            display: "inline-block", transition: "background-color 0.3s"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#ea580c")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#f97316")}
        >
          Explore Our Services →
        </Link>
      </div>

      {/* Share Section */}
      <div style={{
        borderTop: "1px solid #efe5e0", paddingTop: "20px",
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px"
      }}>
        <p style={{ margin: 0, color: "#999", fontSize: "14px" }}>Share this story:</p>
        <div style={{ display: "flex", gap: "12px" }}>
          {["📱", "💬", "🔗"].map((icon, idx) => (
            <button
              key={idx}
              style={{
                background: "#f3f4f6", border: "none", borderRadius: "6px",
                padding: "8px 12px", cursor: "pointer", fontSize: "16px", transition: "all 0.2s"
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "#fff7ed";
                (e.currentTarget as HTMLElement).style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = "#f3f4f6";
                (e.currentTarget as HTMLElement).style.transform = "scale(1)";
              }}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Stories() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<typeof allStories[0] | null>(null);

  const totalPages = Math.ceil(allStories.length / STORIES_PER_PAGE); // 5 pages
  const startIndex = (currentPage - 1) * STORIES_PER_PAGE;
  const pageStories = allStories.slice(startIndex, startIndex + STORIES_PER_PAGE);

  // Scroll to top function - SPA safe
  const scrollTop = () => {
    try { document.getElementById("stories-top")?.scrollIntoView({ behavior: "smooth" }); } catch { /* */ }
  };

  if (selected) return (
    <div id="stories-top">
      <StoryDetail story={selected} onBack={() => { setSelected(null); scrollTop(); }} />
    </div>
  );

  return (
    <div id="stories-top" style={{ maxWidth: "1200px", margin: "40px auto", padding: "0 20px", fontFamily: "Arial, sans-serif" }}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <h1 style={{ fontSize: "32px", color: "#f97316", fontWeight: "700" }}>Beauty Stories</h1>
        <p style={{ color: "#666", marginTop: "8px", fontSize: "15px" }}>
          Tips, trends, and tales from the world of beauty.
        </p>
        <p style={{ color: "#aaa", fontSize: "13px", marginTop: "4px" }}>
          Page {currentPage} of {totalPages} — {allStories.length} total stories
        </p>
      </div>

      {/* Stories Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "25px" }}>
        {pageStories.map((s) => (
          <div
            key={s.id}
            onClick={() => { setSelected(s); scrollTop(); }}
            style={{
              backgroundColor: "#fff", borderRadius: "10px", overflow: "hidden",
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)", cursor: "pointer", transition: "all 0.25s"
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 10px 25px rgba(0,0,0,0.14)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
            }}
          >
            <div style={{ height: "200px", overflow: "hidden" }}>
              <img
                src={s.image}
                alt={s.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s" }}
                onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.05)")}
                onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
              />
            </div>
            <div style={{ padding: "14px 16px" }}>
              <span style={{ fontSize: "11px", color: "#f97316", fontWeight: "bold" }}>{s.tags}</span>
              <h3 style={{ fontSize: "14px", fontWeight: 600, color: "#333", lineHeight: "1.45", margin: "7px 0 10px" }}>
                {s.title}
              </h3>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#f97316", fontSize: "13px", fontWeight: "bold" }}>Read More →</span>
                <span style={{ fontSize: "11px", color: "#ccc" }}>#{s.id}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginTop: "40px", flexWrap: "wrap" }}>
        {/* Prev button */}
        <button
          onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); scrollTop(); }}
          disabled={currentPage === 1}
          style={{
            padding: "9px 18px", border: "1px solid #ddd", borderRadius: "6px",
            cursor: currentPage === 1 ? "not-allowed" : "pointer",
            backgroundColor: currentPage === 1 ? "#f5f5f5" : "#fff",
            color: currentPage === 1 ? "#ccc" : "#333", fontWeight: "bold", fontSize: "13px"
          }}
        >
          ← Prev
        </button>

        {/* Page numbers */}
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i}
            onClick={() => { setCurrentPage(i + 1); scrollTop(); }}
            style={{
              padding: "9px 16px", border: "none", borderRadius: "6px",
              cursor: "pointer", fontWeight: "bold", fontSize: "13px",
              backgroundColor: currentPage === i + 1 ? "#f97316" : "#f3f4f6",
              color: currentPage === i + 1 ? "#fff" : "#555",
              boxShadow: currentPage === i + 1 ? "0 2px 8px rgba(249,115,22,0.4)" : "none",
              minWidth: "40px"
            }}
          >
            {i + 1}
          </button>
        ))}

        {/* Next button */}
        <button
          onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); scrollTop(); }}
          disabled={currentPage === totalPages}
          style={{
            padding: "9px 18px", border: "1px solid #ddd", borderRadius: "6px",
            cursor: currentPage === totalPages ? "not-allowed" : "pointer",
            backgroundColor: currentPage === totalPages ? "#f5f5f5" : "#fff",
            color: currentPage === totalPages ? "#ccc" : "#333", fontWeight: "bold", fontSize: "13px"
          }}
        >
          Next →
        </button>
      </div>

      {/* Stories count info */}
      <p style={{ textAlign: "center", color: "#bbb", fontSize: "13px", marginTop: "15px" }}>
        Showing {startIndex + 1}–{Math.min(startIndex + STORIES_PER_PAGE, allStories.length)} of {allStories.length} stories
      </p>
    </div>
  );
}
