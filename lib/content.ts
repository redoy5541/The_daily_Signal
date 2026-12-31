import { site } from "@/lib/site";

export const services = [
  { title: "New websites", text: "A clear site that shows what you do, where you are and how to reach you.", points: ["Pages planned around your customers", "Works on phones, tablets and computers", "Contact details and map link"] },
  { title: "Redesigns", text: "Replace an old or hard-to-use site with one that works well on phones.", points: ["We review your current site first", "Your business information is carried over", "Clearer navigation and layout"] },
  { title: "Hosting and updates", text: "We keep your site online and make small changes when you need them.", points: ["Hosting", "Small monthly updates", "Help when something breaks"] },
];

export const industries = [
  { title: "Restaurants and cafes", text: "Menu, opening hours, directions and table requests." },
  { title: "Salons and barbers", text: "Services, prices, photos of your work and booking requests." },
  { title: "Home services", text: "Service areas, past jobs and quote requests for cleaners and contractors." },
];

export const steps = [
  ["Talk", "You tell us about your business and goals."],
  ["Design", "We build a first draft for you to review."],
  ["Refine", "You request changes within the agreed rounds."],
  ["Launch", "We publish the site on your domain."],
];

export const plans = [
  { name: "Starter", price: site.setupPrice, unit: "one time", featured: false, items: ["One-page website", "Works on phones", "Contact details and map link", "2 rounds of changes"] },
  { name: "Business", price: site.businessPrice, unit: "one time", featured: true, items: ["Up to 5 pages", "Works on phones", "Enquiry form", "Basic search engine setup", "2 rounds of changes"] },
  { name: "Care", price: site.monthlyPrice, unit: "per month", featured: false, items: ["Hosting", "Small monthly updates", "Help when something breaks"] },
];

export const questions = [
  ["What do I need to provide?", "Your business details, services, prices, logo and photos. We can talk through anything you do not have yet."],
  ["Is the domain included?", "No. The domain is a separate yearly cost, registered in your name."],
  ["How long does it take?", "It depends on the size of the site. We agree on a date before work starts."],
  ["How do I pay?", "Half before work starts and half when you approve the site, before launch."],
];
