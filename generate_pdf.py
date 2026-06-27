from fpdf import FPDF

class LabhGharPDF(FPDF):
    def header(self):
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(26, 54, 93)
        self.cell(0, 8, "LabhGhar - Sarkari Yojana App", align="C", new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(26, 54, 93)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(4)

    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(128)
        self.cell(0, 10, f"Page {self.page_no()}/{{nb}}", align="C")

    def section_title(self, title):
        self.set_font("Helvetica", "B", 14)
        self.set_text_color(26, 54, 93)
        self.set_fill_color(230, 240, 250)
        self.cell(0, 10, title, new_x="LMARGIN", new_y="NEXT", fill=True)
        self.ln(3)

    def sub_title(self, title):
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(42, 67, 101)
        self.cell(0, 8, title, new_x="LMARGIN", new_y="NEXT")
        self.ln(1)

    def body_text(self, text):
        self.set_font("Helvetica", "", 10)
        self.set_text_color(45, 55, 72)
        self.multi_cell(0, 6, text)
        self.ln(2)

    def bullet(self, text):
        self.set_font("Helvetica", "", 10)
        self.set_text_color(45, 55, 72)
        x = self.get_x()
        self.cell(8, 6, "-")
        self.multi_cell(0, 6, text)
        self.ln(1)

    def code_block(self, text):
        self.set_font("Courier", "", 9)
        self.set_text_color(45, 55, 72)
        self.set_fill_color(240, 240, 240)
        self.multi_cell(0, 5, text, fill=True)
        self.ln(3)

    def table_row(self, col1, col2, header=False):
        if header:
            self.set_font("Helvetica", "B", 10)
            self.set_fill_color(26, 54, 93)
            self.set_text_color(255, 255, 255)
        else:
            self.set_font("Helvetica", "", 10)
            self.set_text_color(45, 55, 72)
            self.set_fill_color(245, 245, 245)
        self.cell(80, 8, col1, border=1, fill=True)
        self.cell(110, 8, col2, border=1, fill=True, new_x="LMARGIN", new_y="NEXT")


pdf = LabhGharPDF()
pdf.alias_nb_pages()
pdf.set_auto_page_break(auto=True, margin=20)
pdf.add_page()

# Title
pdf.set_font("Helvetica", "B", 24)
pdf.set_text_color(26, 54, 93)
pdf.cell(0, 15, "LabhGhar", align="C", new_x="LMARGIN", new_y="NEXT")
pdf.set_font("Helvetica", "", 12)
pdf.set_text_color(100, 100, 100)
pdf.cell(0, 8, "Sarkari Yojana App - Step by Step Guide", align="C", new_x="LMARGIN", new_y="NEXT")
pdf.ln(10)

# ========== PHASE 1 ==========
pdf.section_title("PHASE 1: Environment Setup")

pdf.sub_title("Step 1: Flutter Install Karo")
pdf.bullet("Browser mein ja: https://docs.flutter.dev/get-started/install/windows/mobile")
pdf.bullet("Flutter SDK download kar (ZIP ~1.1GB)")
pdf.bullet("Extract kar C:\\flutter mein")
pdf.bullet("C:\\flutter\\bin ko System PATH mein add kar:")
pdf.bullet("   Search 'env' -> 'Edit the system environment variables'")
pdf.bullet("   Environment Variables -> Path -> Edit -> New -> C:\\flutter\\bin")
pdf.bullet("   OK sab jagah")
pdf.ln(3)

pdf.sub_title("Step 2: Android Studio Install Karo")
pdf.bullet("Download: https://developer.android.com/studio")
pdf.bullet("Install kar with default settings")
pdf.bullet("First launch pe Standard setup choose kar")
pdf.bullet("(sab automatically install ho jayega - SDK, emulator, etc.)")
pdf.ln(3)

pdf.sub_title("Step 3: Verify Karo")
pdf.code_block("flutter doctor")
pdf.body_text("Sab green tick ho jana chahiye. Agar kuch red hai toh wo fix karo.")
pdf.ln(5)

# ========== PHASE 2 ==========
pdf.section_title("PHASE 2: Project Create Karo")

pdf.sub_title("Step 4: Project bana")
pdf.code_block("cd C:\\Users\\lenovo\\OneDrive\\Desktop\nflutter create labhghar_app\ncd labhghar_app")
pdf.ln(3)

pdf.sub_title("Step 5: VS Code mein open kar")
pdf.code_block("code .")
pdf.ln(3)

pdf.sub_title("Step 6: Extensions install kar (VS Code mein)")
pdf.bullet("Flutter")
pdf.bullet("Dart")
pdf.ln(5)

# ========== PHASE 3 ==========
pdf.section_title("PHASE 3: App Ka Architecture")

pdf.body_text("Bhai, tera app 3 screens ka hoga with real data filtering:")
pdf.ln(2)

pdf.code_block(
    "labhghar_app/\n"
    "  lib/\n"
    "    main.dart                 <- App entry point\n"
    "    models/\n"
    "      scheme.dart             <- Scheme data model\n"
    "    data/\n"
    "      schemes_data.dart       <- Saari yojana ka data\n"
    "    screens/\n"
    "      home_screen.dart        <- Home / Welcome screen\n"
    "      profile_screen.dart     <- Name, Category, Age input\n"
    "      scheme_list_screen.dart <- Filtered schemes dikhega\n"
    "    widgets/\n"
    "      category_card.dart      <- Category selector widget\n"
    "      scheme_tile.dart        <- Ek scheme ka card"
)
pdf.ln(5)

# ========== PHASE 4 ==========
pdf.section_title("PHASE 4: Kaunsi Screens Banegi")

pdf.sub_title("Screen 1: Home Screen")
pdf.bullet("App logo + 'LabhGarh' naam")
pdf.bullet("'Shuru Karo' button")
pdf.bullet("Thoda descriptive text about the app")
pdf.ln(3)

pdf.sub_title("Screen 2: Profile / Filter Screen")
pdf.bullet("Naam input field")
pdf.bullet("Category select: General / OBC / SC / ST (buttons)")
pdf.bullet("Age input field")
pdf.bullet("Gender select (optional)")
pdf.bullet("State select (optional - future scope)")
pdf.bullet("'Schemes Dikhao' button")
pdf.ln(3)

pdf.sub_title("Screen 3: Scheme List Screen")
pdf.bullet("Upar filter summary dikhega (Category: SC, Age: 25)")
pdf.bullet("Neeche schemes ki list")
pdf.bullet("Har scheme card mein:")
pdf.bullet("    - Scheme ka naam")
pdf.bullet("    - Kaunsi department se hai")
pdf.bullet("    - Kitna fayda milega (benefit)")
pdf.bullet("    - Age limit")
pdf.bullet("    - Category (kaun eligible hai)")
pdf.bullet("Filter logic: Sirf wahi schemes dikhengi jo user ki")
pdf.bullet("    category + age ke liye eligible hain")
pdf.ln(5)

# ========== PHASE 5 ==========
pdf.section_title("PHASE 5: Data Model")

pdf.code_block(
    "// Ek scheme ka structure\n"
    "class Scheme {\n"
    "  String name;          // PM Scholarship Scheme\n"
    "  String department;    // Education Ministry\n"
    "  String benefit;       // Rs 10,000 yearly\n"
    "  String category;      // General/OBC/SC/ST/All\n"
    "  int maxAge;           // 25\n"
    "  String description;   // Detailed info\n"
    "  String officialLink;  // Website (future)\n"
    "}"
)
pdf.ln(5)

# ========== PHASE 6 ==========
pdf.section_title("PHASE 6: Key Features")

pdf.table_row("Feature", "Priority", header=True)
pdf.table_row("Category-wise filtering", "Must")
pdf.table_row("Age-based filtering", "Must")
pdf.table_row("Clean UI (Material Design)", "Must")
pdf.table_row("Hindi + English text", "Must")
pdf.table_row("20+ real government schemes", "Must")
pdf.table_row("Search schemes by name", "Nice to have")
pdf.table_row("Bookmark/Favorite schemes", "Nice to have")
pdf.table_row("Share scheme", "Nice to have")
pdf.table_row("Dark mode", "Future")
pdf.ln(5)

# ========== PHASE 7 ==========
pdf.section_title("PHASE 7: Run Karo")

pdf.code_block("# Phone pe (USB Debugging ON karke)\nflutter run\n\n# Ya Chrome pe\nflutter run -d chrome")
pdf.ln(8)

# ========== SUMMARY ==========
pdf.section_title("Quick Summary")

pdf.table_row("Step", "Kaam", header=True)
pdf.table_row("1", "Flutter SDK install")
pdf.table_row("2", "Android Studio install")
pdf.table_row("3", "flutter doctor se verify")
pdf.table_row("4", "flutter create labhghar_app")
pdf.table_row("5", "3 screens banao")
pdf.table_row("6", "Scheme data daalo")
pdf.table_row("7", "Filter logic lagao")
pdf.table_row("8", "Run karo!")

pdf.ln(8)
pdf.set_font("Helvetica", "I", 11)
pdf.set_text_color(26, 54, 93)
pdf.cell(0, 10, "Pehle Phase 1 (Flutter + Android Studio install) kar.", align="C", new_x="LMARGIN", new_y="NEXT")
pdf.cell(0, 8, "Uske baad bol - saara code likh dunga step by step!", align="C", new_x="LMARGIN", new_y="NEXT")

output_path = r"C:\Users\lenovo\OneDrive\Desktop\LabhGhar\LabhGhar_Guide.pdf"
pdf.output(output_path)
print(f"PDF ban gaya: {output_path}")
