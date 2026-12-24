// Web leads only. Not yet confirmed by locals or visited.
const PLACES = [
 {
  "city": "Pune",
  "name": "Bedekar Misal",
  "area": "Narayan Peth",
  "category": "Street food",
  "speciality": "Misal pav",
  "source": "https://indiago.app/en/pune/breakfast/",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Pune",
  "name": "Vaidya Upahar Gruha",
  "area": "Budhwar Peth",
  "category": "Street food",
  "speciality": "Green and sweet misal pav",
  "source": "https://indiandistricts.in/cultures/maharashtra/pune/food/",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Pune",
  "name": "Shri Kala Snacks Centre (Aaba Misalwale)",
  "area": "Rasta Peth",
  "category": "Street food",
  "speciality": "Misal",
  "source": "https://www.goya.in/blog/a-misal-trail-through-pune",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Pune",
  "name": "Shree Upahar Gruha",
  "area": "Sadashiv Peth, near Shanipar",
  "category": "Street food",
  "speciality": "Mild misal",
  "source": "https://indiago.app/en/pune/breakfast/",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Pune",
  "name": "Katakirr Misal",
  "area": "Karve Nagar",
  "category": "Street food",
  "speciality": "Very spicy misal",
  "source": "https://indiago.app/en/pune/breakfast/",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Pune",
  "name": "Hotel Ramnath",
  "area": "Sadashiv Peth",
  "category": "Street food",
  "speciality": "Ramnath misal",
  "source": "https://www.mypunepulse.com/from-bun-maska-to-misal-8-iconic-pune-eateries-that-have-shaped-the-citys-culinary-legacy/",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Pune",
  "name": "Dorabjee and Sons",
  "area": "Camp",
  "category": "Local meals",
  "speciality": "Parsi dhansak",
  "source": "https://www.cityshor.com/public/pune/the-5-old-iconic-eateries-every-punekar-should-visit",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Pune",
  "name": "Cafe Goodluck",
  "area": "",
  "category": "Cafe",
  "speciality": "Bun maska and Irani chai",
  "source": "https://indiandistricts.in/cultures/maharashtra/pune/food/",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Mumbai",
  "name": "Ashok Vada Pav",
  "area": "Dadar West, opposite Kirti College",
  "category": "Street food",
  "speciality": "Vada pav",
  "source": "https://www.baconismagic.ca/?p=62557",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Mumbai",
  "name": "Aaswad",
  "area": "Dadar West, opposite Shivaji Park",
  "category": "Local meals",
  "speciality": "Misal pav",
  "source": "https://www.baconismagic.ca/?p=62557",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Mumbai",
  "name": "Aaram Vada Pav",
  "area": "CSMT",
  "category": "Street food",
  "speciality": "Vada pav",
  "source": "https://www.freepressjournal.in/ampstories/lifestyle/monsoon-in-mumbai-is-incomplete-without-these-5-iconic-vada-pavs",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Mumbai",
  "name": "Graduate Vada Pav",
  "area": "Byculla",
  "category": "Street food",
  "speciality": "Vada pav",
  "source": "https://www.freepressjournal.in/ampstories/lifestyle/monsoon-in-mumbai-is-incomplete-without-these-5-iconic-vada-pavs",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Mumbai",
  "name": "Mamledar Misal",
  "area": "",
  "category": "Street food",
  "speciality": "Misal pav",
  "source": "https://homegrown.co.in/amp/story/homegrown-explore/19-essential-maharashtrian-dishes-in-mumbai-you-need-to-try-where-to-get-them",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Kolhapur",
  "name": "Bawada Misal",
  "area": "Kasaba Bawada",
  "category": "Street food",
  "speciality": "Kolhapuri misal",
  "source": "https://www.tripadvisor.com/--d10247501.html",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Kolhapur",
  "name": "Hotel Opal",
  "area": "",
  "category": "Local meals",
  "speciality": "Tambda and pandhra rassa thali",
  "source": "https://www.tripadvisor.com/--d1094448.html",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Jaipur",
  "name": "Rawat Mishthan Bhandar",
  "area": "Sindhi Camp",
  "category": "Street food",
  "speciality": "Pyaaz kachori",
  "source": "https://www.district.in/blog/street-food-jaipur",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Jaipur",
  "name": "Sardar Ji's Lassi and Kachori",
  "area": "Shop 31, Nehru Bazaar, MI Road",
  "category": "Street food",
  "speciality": "Hing kachori and lassi",
  "source": "https://www.district.in/dining/jaipur/jai-hind-restaurant-mi-road",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Jaipur",
  "name": "Mahaveer Rabri Bhandar",
  "area": "Chandpole Bazar",
  "category": "Dessert",
  "speciality": "Rabri",
  "source": "https://www.timeout.com/india/restaurants/best-restaurants-jaipur",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Jaipur",
  "name": "Samrat",
  "area": "",
  "category": "Street food",
  "speciality": "Kachori and samosa",
  "source": "https://www.outlooktraveller.com/amp/story/experiences/food-and-drink/best-street-food-in-jaipur",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Jaipur",
  "name": "Shreenath Lassiwala",
  "area": "MI Road",
  "category": "Dessert",
  "speciality": "Lassi",
  "source": "https://www.district.in/blog/breakfast-in-old-jaipur",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Kochi",
  "name": "Kayees Biriyani",
  "area": "2-18 Calvathy Road, Fort Kochi",
  "category": "Local meals",
  "speciality": "Biryani",
  "source": "https://www.outlooktraveller.com/experiences/food-and-drink/from-gujarati-cuisine-to-traditional-keralite-dishes-here-are-the-best-places-to-eat-in-kochi",
  "status": "pending",
  "checked": "2026-12-24"
 },
 {
  "city": "Kochi",
  "name": "Kashi Art Cafe",
  "area": "Fort Kochi",
  "category": "Cafe",
  "speciality": "Coffee",
  "source": "https://www.outlooktraveller.com/experiences/food-and-drink/from-gujarati-cuisine-to-traditional-keralite-dishes-here-are-the-best-places-to-eat-in-kochi",
  "status": "pending",
  "checked": "2026-12-24"
 }
];
