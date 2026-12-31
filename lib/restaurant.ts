// Sample content for a made-up restaurant. Replace it all for a real client.
export const restaurant = {
  name: "Olive and Ember",
  street: "123 Sample Street",
  city: "Your City, ST 00000",
  phone: "(555) 555-0123",
  phoneLink: "+15555550123",
  map: "https://www.google.com/maps/search/?api=1&query=123+Sample+Street",
  hours: [["Monday", "Closed"], ["Tue to Thu", "5 to 9 pm"], ["Fri and Sat", "5 to 11 pm"], ["Sunday", "11 am to 8 pm"]],
};

export type Art = "bread" | "pizza" | "pasta" | "dessert" | "oven" | "greens";

export const categories: { id: string; name: string; art: Art; items: [string, string, string][] }[] = [
  { id: "starters", name: "Starters", art: "bread", items: [["Charred bread", "$7", "Whipped ricotta, honey, black pepper"], ["Roasted peppers", "$9", "Capers, basil, olive oil"], ["Crispy calamari", "$13", "Lemon and garlic aioli"]] },
  { id: "mains", name: "Mains", art: "pizza", items: [["Margherita pizza", "$15", "Tomato, fresh mozzarella, basil"], ["Tagliatelle ragu", "$19", "Slow-cooked beef and pork"], ["Wood-fired chicken", "$24", "Potatoes and greens"]] },
  { id: "desserts", name: "Desserts", art: "dessert", items: [["Tiramisu", "$9", "Espresso and mascarpone"], ["Panna cotta", "$8", "Seasonal fruit"], ["Gelato", "$6", "Ask for today's flavors"]] },
];

export const gallery: { art: Art; title: string }[] = [
  { art: "oven", title: "The wood oven" },
  { art: "pizza", title: "Margherita pizza" },
  { art: "pasta", title: "Fresh tagliatelle" },
  { art: "bread", title: "Charred bread" },
  { art: "greens", title: "Seasonal greens" },
  { art: "dessert", title: "Panna cotta" },
];
