export const SITE_URL = "https://sohagsheik.com";

export const site = {
   name: "Sohag Sheik",
   fullName: "Mohammad Sohag Sheik",
   role: "Full Stack Engineer",
   location: "Dhaka, Bangladesh",
   timezone: "GMT+6",
   email: "sohagsheik32@gmail.com",
   phone: "+880 1540-042699",
   phoneHref: "tel:+8801540042699",
   github: "https://github.com/smsohag32",
   linkedin: "https://www.linkedin.com/in/sohagsheik/",
   calendly: "https://calendly.com/sohagsheik32/30min",
};

/** Base URL of the Express API. Override with NEXT_PUBLIC_API_URL (e.g. http://localhost:4100/api/v1). */
export const API_URL = (
   process.env.NEXT_PUBLIC_API_URL || "https://sohagsheik-server.vercel.app/api/v1"
).replace(/\/$/, "");
