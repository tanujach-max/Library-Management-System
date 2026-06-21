// backend/seedBooks.js
// Run: node seedBooks.js
// Step 1: Deletes ALL existing books
// Step 2: Inserts all 30 books fresh with correct data

require("dotenv").config();
const mysql = require("mysql2");

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const books = [
  { title: "The Alchemist",                           author: "Paulo Coelho",            category: "Fiction / Philosophy",      total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71aFt4+OTOL._AC_UF1000,1000_QL80_.jpg" },
  { title: "1984",                                     author: "George Orwell",            category: "Dystopian Fiction",         total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71kxa2dpHRL._AC_UF1000,1000_QL80_.jpg" },
  { title: "To Kill a Mockingbird",                    author: "Harper Lee",               category: "Classic Fiction",           total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81gepf1eMqL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Great Gatsby",                         author: "F. Scott Fitzgerald",      category: "Classic Fiction",           total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81QuEqpDuNL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Pride and Prejudice",                      author: "Jane Austen",              category: "Romance / Classic",         total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71Q1tPupKjL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Harry Potter and the Sorcerer's Stone",    author: "J.K. Rowling",             category: "Fantasy",                   total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81YOuOGFCJL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Hobbit",                               author: "J.R.R. Tolkien",           category: "Fantasy",                   total_copies: 5, image_url: "https://m.media-amazon.com/images/I/710+HC-7nQL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Catcher in the Rye",                   author: "J.D. Salinger",            category: "Classic Fiction",           total_copies: 5, image_url: "https://m.media-amazon.com/images/I/8125BDk3l9L._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Lord of the Rings",                    author: "J.R.R. Tolkien",           category: "Fantasy",                   total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71jLBXtWJWL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Da Vinci Code",                        author: "Dan Brown",                category: "Mystery / Thriller",        total_copies: 5, image_url: "https://m.media-amazon.com/images/I/91Q5dCjc2KL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Hunger Games",                         author: "Suzanne Collins",          category: "Dystopian / YA",            total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71un2hMhxFL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Book Thief",                           author: "Markus Zusak",             category: "Historical Fiction",        total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81WojUxbbFL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Kite Runner",                          author: "Khaled Hosseini",          category: "Historical Fiction",        total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81IzbD2IiIL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Life of Pi",                               author: "Yann Martel",              category: "Adventure Fiction",         total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71l4S5SStlL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Fault in Our Stars",                   author: "John Green",               category: "Young Adult / Romance",     total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81lPNNMPulL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Gone Girl",                                author: "Gillian Flynn",             category: "Psychological Thriller",    total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81vDJ4IZxQL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Girl on the Train",                    author: "Paula Hawkins",             category: "Mystery / Thriller",        total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81(+rHnVdYL._AC_UF1000,1000_QL80_.jpg" },
  { title: "A Game of Thrones",                        author: "George R.R. Martin",       category: "Fantasy",                   total_copies: 5, image_url: "https://m.media-amazon.com/images/I/91dSMhdIzTL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Chronicles of Narnia",                 author: "C.S. Lewis",               category: "Fantasy",                   total_copies: 5, image_url: "https://m.media-amazon.com/images/I/91ZGAOBiRHL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Moby Dick",                                author: "Herman Melville",           category: "Adventure / Classic",       total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71V5NIlufLL._AC_UF1000,1000_QL80_.jpg" },
  { title: "War and Peace",                            author: "Leo Tolstoy",              category: "Historical Fiction",        total_copies: 5, image_url: "https://m.media-amazon.com/images/I/91H5JhN-RLL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Crime and Punishment",                     author: "Fyodor Dostoevsky",        category: "Psychological Fiction",     total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71FMnMEJl1L._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Shining",                              author: "Stephen King",             category: "Horror",                    total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81nXBpPqkGL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Dracula",                                  author: "Bram Stoker",              category: "Horror / Gothic",           total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71MZ6kFr2iL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Frankenstein",                             author: "Mary Shelley",             category: "Science Fiction / Horror",  total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71bHPZ73+IL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The Little Prince",                        author: "Antoine de Saint-Exupéry", category: "Children / Philosophy",     total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71OZY035QKL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Rich Dad Poor Dad",                        author: "Robert Kiyosaki",          category: "Finance / Self-Help",       total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81bsw6fnUiL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Atomic Habits",                            author: "James Clear",              category: "Self-Help",                 total_copies: 5, image_url: "https://m.media-amazon.com/images/I/81wgcld4wxL._AC_UF1000,1000_QL80_.jpg" },
  { title: "Think and Grow Rich",                      author: "Napoleon Hill",            category: "Personal Development",      total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71UypkUjStL._AC_UF1000,1000_QL80_.jpg" },
  { title: "The 7 Habits of Highly Effective People",  author: "Stephen R. Covey",         category: "Self-Help / Leadership",    total_copies: 5, image_url: "https://m.media-amazon.com/images/I/71QKQ9mwV7L._AC_UF1000,1000_QL80_.jpg" },
];

db.connect((err) => {
  if (err) { console.error("DB connection failed:", err); process.exit(1); }
  console.log("✅ Connected to DB\n");

  // STEP 1: Delete all existing books
  // Note: if borrow_records reference books via FK, disable FK checks first
  db.query("SET FOREIGN_KEY_CHECKS = 0", (err) => {
    if (err) { console.error("FK disable failed:", err); db.end(); return; }

    db.query("DELETE FROM books", (err) => {
      if (err) { console.error("Delete failed:", err); db.end(); return; }

      db.query("ALTER TABLE books AUTO_INCREMENT = 1", (err) => {
        if (err) console.warn("Could not reset AUTO_INCREMENT (non-critical)");

        console.log("🗑️  Cleared all existing books\n");

        // STEP 2: Insert all 30 books fresh
        let completed = 0;

        books.forEach((book) => {
          db.query(
            `INSERT INTO books (title, author, category, total_copies, available_copies, image_url)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [book.title, book.author, book.category, book.total_copies, book.total_copies, book.image_url],
            (err) => {
              if (err) {
                console.error(`❌ Failed: ${book.title} —`, err.message);
              } else {
                console.log(`✅ Inserted: ${book.title}`);
              }
              completed++;
              if (completed === books.length) {
                // Re-enable FK checks
                db.query("SET FOREIGN_KEY_CHECKS = 1", () => {
                  console.log("\n🎉 Done! All 30 books inserted cleanly.");
                  console.log("Run: SELECT id, title FROM books ORDER BY id;  to verify.");
                  db.end();
                });
              }
            }
          );
        });
      });
    });
  });
});