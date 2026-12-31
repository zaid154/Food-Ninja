const bcrypt = require("bcryptjs");

const SALT_ROUNDS = 12;

const customerProfiles = [
  {
    name: "Sara Khan",
    email: "sarakhan.del96@gmail.com",
    phone: "9876543210",
    address: "Flat 204, Lotus Heights, Vaibhav Khand, Indirapuram, Ghaziabad - 201014",
  },
  {
    name: "Aarav Sharma",
    email: "aarav.sharma98@gmail.com",
    phone: "9811234501",
    address: "B-14, Middle Circle, Connaught Place, New Delhi - 110001",
  },
  {
    name: "Priya Nair",
    email: "priyanair.work@gmail.com",
    phone: "9818765402",
    address: "H-22, Second Floor, Hauz Khas Enclave, New Delhi - 110016",
  },
  {
    name: "Rohan Verma",
    email: "rohanverma07@gmail.com",
    phone: "9899123403",
    address: "Flat 302, Press Enclave, Saket, New Delhi - 110017",
  },
  {
    name: "Ananya Iyer",
    email: "ananya.iyer24@gmail.com",
    phone: "9711456704",
    address: "M-48, Second Floor, Greater Kailash-1, New Delhi - 110048",
  },
  {
    name: "Kabir Malhotra",
    email: "kabirmalhotra.ggn@gmail.com",
    phone: "9810987605",
    address: "G-19, Arjun Marg, DLF Phase 1, Gurugram - 122002",
  },
  {
    name: "Meera Deshmukh",
    email: "meera.deshmukh95@outlook.com",
    phone: "9958234106",
    address: "K-12, Akashneem Marg, DLF Phase 2, Gurugram - 122002",
  },
  {
    name: "Vikramjeet Singh",
    email: "vikramjeetsingh89@gmail.com",
    phone: "9871345207",
    address: "T-18, Moulsari Avenue, Near Cyber Hub, DLF Phase 3, Gurugram - 122002",
  },
  {
    name: "Sneha Gupta",
    email: "snehagupta.noida@gmail.com",
    phone: "9811678908",
    address: "Flat 504, Tulip Residency, Sector 18, Noida - 201301",
  },
  {
    name: "Arjun Reddy",
    email: "arjunreddy.dev@gmail.com",
    phone: "9910456109",
    address: "Tower B, Flat 1102, Stellar Park, Sector 62, Noida - 201309",
  },
  {
    name: "Zoya Siddiqui",
    email: "zoya.siddiqui11@gmail.com",
    phone: "9873567210",
    address: "1428, Katra Neel, Chandni Chowk, New Delhi - 110006",
  },
  {
    name: "Aditya Joshi",
    email: "adityajoshi.dwk@gmail.com",
    phone: "9891678311",
    address: "Flat 608, Ashirwad Apartments, Sector 12, Dwarka, New Delhi - 110078",
  },
  {
    name: "Ritu Kapoor",
    email: "ritukapoor.77@yahoo.co.in",
    phone: "9818234412",
    address: "A-74, Ahinsa Vihar, Sector 9, Rohini, New Delhi - 110085",
  },
  {
    name: "Siddharth Bansal",
    email: "sid.bansal94@gmail.com",
    phone: "9999345513",
    address: "Flat 109, Pocket 4, Mayur Vihar Phase 1, New Delhi - 110091",
  },
  {
    name: "Pooja Chawla",
    email: "poojachawla.ln@gmail.com",
    phone: "9810456614",
    address: "J-34, First Floor, Lajpat Nagar II, New Delhi - 110024",
  },
  {
    name: "Devansh Tiwari",
    email: "devansh.tiwari02@gmail.com",
    phone: "9717567715",
    address: "Flat 903, Regency Park 2, DLF Phase 4, Gurugram - 122009",
  },
  {
    name: "Nisha Kulkarni",
    email: "nishakulkarni93@gmail.com",
    phone: "9871678816",
    address: "Tower 4, Flat 1402, The Park Place, DLF Phase 5, Gurugram - 122009",
  },
  {
    name: "Farhan Qureshi",
    email: "farhan.qureshi786@gmail.com",
    phone: "9899789917",
    address: "19-B, Deer Park Lane, Hauz Khas Village, New Delhi - 110016",
  },
  {
    name: "Kavya Menon",
    email: "kavyamenon.99@gmail.com",
    phone: "9958890018",
    address: "E-112, Near Select Citywalk, Saket, New Delhi - 110017",
  },
  {
    name: "Nikhil Agarwal",
    email: "nikhil.agarwal88@outlook.com",
    phone: "9811901119",
    address: "R-29, Ground Floor, Greater Kailash-1, New Delhi - 110048",
  },
  {
    name: "Tanvi Bhatia",
    email: "tanvibhatia.gzb@gmail.com",
    phone: "9818012220",
    address: "Flat 702, Windsor Street, Shipra Suncity, Indirapuram, Ghaziabad - 201014",
  },
  {
    name: "Harshvardhan Rao",
    email: "harsh.rao1997@gmail.com",
    phone: "9910123321",
    address: "B-405, Rail Vihar, Sector 62, Noida - 201309",
  },
  {
    name: "Ishita Banerjee",
    email: "ishitabanerjee.del@gmail.com",
    phone: "9873234422",
    address: "Pocket C, Flat 84B, Mayur Vihar Phase 2, New Delhi - 110091",
  },
  {
    name: "Pranav Saxena",
    email: "pranav.saxena91@gmail.com",
    phone: "9891345523",
    address: "Flat 312, Pragati Apartments, Sector 6, Dwarka, New Delhi - 110075",
  },
  {
    name: "Shreya Chatterjee",
    email: "shreya.chatterjee96@gmail.com",
    phone: "9810456624",
    address: "C-56, Sachdeva Enclave, Sector 13, Rohini, New Delhi - 110085",
  },
  {
    name: "Manish Yadav",
    email: "manishyadav.hr26@gmail.com",
    phone: "9711567725",
    address: "Building 8C, Cyber Hub, DLF Cyber City, Gurugram - 122002",
  },
  {
    name: "Divya Krishnan",
    email: "divya.krishnan94@gmail.com",
    phone: "9871678826",
    address: "F-42, Outer Circle, Connaught Place, New Delhi - 110001",
  },
  {
    name: "Kunal Mehra",
    email: "kunalmehra.09@gmail.com",
    phone: "9899789927",
    address: "A-88, Amar Colony, Lajpat Nagar IV, New Delhi - 110024",
  },
  {
    name: "Aisha Mirza",
    email: "aishamirza.olddelhi@gmail.com",
    phone: "9958890028",
    address: "2114, Ballimaran Road, Chandni Chowk, New Delhi - 110006",
  },
  {
    name: "Gaurav Chauhan",
    email: "gaurav.chauhan92@yahoo.co.in",
    phone: "9811901129",
    address: "J-19, Atta Market Road, Sector 18, Noida - 201301",
  },
  {
    name: "Ritika Sethi",
    email: "ritikasethi.ggn@gmail.com",
    phone: "9818012230",
    address: "E-24, Silver Oaks Avenue, DLF Phase 1, Gurugram - 122002",
  },
  {
    name: "Varun Khanna",
    email: "varunkhanna.saket@gmail.com",
    phone: "9910123331",
    address: "D-65, Freedom Fighter Enclave, Saket, New Delhi - 110068",
  },
  {
    name: "Nandini Pillai",
    email: "nandinipillai97@gmail.com",
    phone: "9873234432",
    address: "N-118, Third Floor, Greater Kailash-1, New Delhi - 110048",
  },
  {
    name: "Amanpreet Kaur",
    email: "amanpreet.kaur95@gmail.com",
    phone: "9891345533",
    address: "Flat 405, Ashoka Enclave, Sector 11, Dwarka, New Delhi - 110075",
  },
  {
    name: "Rajat Srivastava",
    email: "rajat.srivastava90@gmail.com",
    phone: "9810456634",
    address: "B-102, Ahinsa Khand 2, Indirapuram, Ghaziabad - 201014",
  },
  {
    name: "Simran Gill",
    email: "simrangill.21@gmail.com",
    phone: "9717567735",
    address: "L-14, Jacaranda Marg, DLF Phase 2, Gurugram - 122002",
  },
  {
    name: "Mohit Garg",
    email: "mohitgarg.ca@gmail.com",
    phone: "9871678836",
    address: "H-17, Pocket 2, Sector 7, Rohini, New Delhi - 110085",
  },
  {
    name: "Bhavna Arora",
    email: "bhavna.arora87@outlook.com",
    phone: "9899789937",
    address: "D-44, Second Floor, Lajpat Nagar I, New Delhi - 110024",
  },
  {
    name: "Yashwant Thakur",
    email: "yashwant.thakur96@gmail.com",
    phone: "9958890038",
    address: "Flat 210, Pocket A, Mayur Vihar Phase 1, New Delhi - 110091",
  },
  {
    name: "Pallavi Deshpande",
    email: "pallavi.deshpande93@gmail.com",
    phone: "9811901139",
    address: "Tower 9, Flat 801, Hamilton Court, DLF Phase 4, Gurugram - 122009",
  },
  {
    name: "Tushar Goel",
    email: "tushargoel.18@gmail.com",
    phone: "9818012240",
    address: "A-28, Near Metro Station, Sector 18, Noida - 201301",
  },
  {
    name: "Kriti Mathur",
    email: "kritimathur.del@gmail.com",
    phone: "9910123341",
    address: "C-11, Green Park Extension Road, Hauz Khas, New Delhi - 110016",
  },
  {
    name: "Sameer Shaikh",
    email: "sameershaikh.94@gmail.com",
    phone: "9873234442",
    address: "982, Nai Sarak, Near Town Hall, Chandni Chowk, New Delhi - 110006",
  },
  {
    name: "Ankita Rawat",
    email: "ankita.rawat98@gmail.com",
    phone: "9891345543",
    address: "Tower C, Flat 604, Pinnacle Towers, Sector 62, Noida - 201309",
  },
  {
    name: "Deepak Negi",
    email: "deepaknegi.uk@gmail.com",
    phone: "9810456644",
    address: "U-32, Pink Town House, DLF Phase 3, Gurugram - 122002",
  },
  {
    name: "Radhika Sengupta",
    email: "radhika.sengupta92@gmail.com",
    phone: "9711567745",
    address: "Flat 1205, Wellington Estate, DLF Phase 5, Gurugram - 122009",
  },
  {
    name: "Vivek Pandey",
    email: "vivekpandey.noida@gmail.com",
    phone: "9871678846",
    address: "Flat 501, Saraswati Apartments, Sector 10, Dwarka, New Delhi - 110075",
  },
  {
    name: "Neha Talwar",
    email: "nehatalwar.gk@gmail.com",
    phone: "9899789947",
    address: "E-76, First Floor, Greater Kailash-1, New Delhi - 110048",
  },
];

async function buildSeedUsers() {
  const adminEmail = (process.env.ADMIN_EMAIL || "zaidm1323@gmail.com").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "zaid@9999201255";
  const customerPassword = process.env.SEED_USER_PASSWORD || "User@12345";

  const [adminPasswordHash, customerPasswordHash] = await Promise.all([
    bcrypt.hash(adminPassword, SALT_ROUNDS),
    bcrypt.hash(customerPassword, SALT_ROUNDS),
  ]);

  const adminUser = {
    name: "Mohd Zaid",
    email: adminEmail,
    password: adminPasswordHash,
    role: "admin",
    isBlocked: false,
    phone: "9876543210",
    address: "FoodNinja HQ, Connaught Place, New Delhi - 110001",
  };

  const customers = customerProfiles.map((profile) => ({
    ...profile,
    password: customerPasswordHash,
    role: "user",
    isBlocked: false,
  }));

  return [adminUser, ...customers];
}

module.exports = { buildSeedUsers, customerProfiles };
