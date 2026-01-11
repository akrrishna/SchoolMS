# Where to Store Homepage Images

## Image Storage Locations

### 1. **Homepage Static Images** (Hero, Campus Photos, etc.)
**Location:** `frontend/public/images/`

Create this folder and add your images here:
```
frontend/public/images/
  ├── hero.jpg          (Main hero/banner image)
  ├── campus1.jpg       (Campus photo 1)
  ├── campus2.jpg       (Campus photo 2)
  ├── campus3.jpg       (Campus photo 3)
  └── ... (any other homepage images)
```

**How to use:**
- In `frontend/public/index.html`, uncomment the image references in the `loadHomepageImages()` function
- Update the image paths to match your file names
- Example: `heroImage.src = './images/hero.jpg';`

### 2. **Principal's Photo**
**Location:** Upload via Admin Panel → Manage Faculty

The principal's photo is automatically pulled from the faculty database:
1. Go to Admin Panel → Manage Faculty
2. Add or edit a faculty member with designation "Principal"
3. Upload their photo
4. The homepage will automatically display their photo and information

**Note:** The system looks for faculty members with designation containing "Principal" (case-insensitive).

### 3. **Gallery Images**
**Location:** Upload via Admin Panel → Manage Gallery

Gallery images are stored in `backend/uploads/gallery/` and can be displayed on the homepage if needed.

## Recommended Image Sizes

- **Hero Image:** 1920x600px (or similar wide aspect ratio)
- **Homepage Images:** 800x600px (or similar 4:3 aspect ratio)
- **Principal Photo:** 400x400px (square, will be displayed as circle)
- **Gallery Images:** 1200x800px (or similar 3:2 aspect ratio)

## Image Formats

- Use **JPG** for photos (smaller file size)
- Use **PNG** for images with transparency
- Use **WebP** for better compression (if supported)

## File Size Recommendations

- Keep images under **500KB** each for faster loading
- Optimize images before uploading (use tools like TinyPNG, ImageOptim, etc.)

## Steps to Add Homepage Images

1. **Add your images** to `frontend/public/images/` folder (already created)

2. **Open `frontend/public/js/main.js`** and find the `loadHomepageImages()` function (around line 169)

3. **For Hero Image (banner at top):**
   - Find this line: `// heroImage.src = './images/hero.jpg';`
   - Remove the `//` at the beginning
   - Change `hero.jpg` to your actual image file name
   - Also uncomment: `// heroImage.style.display = 'block';`

4. **For Homepage Images Grid (campus photos):**
   - Find the section that starts with `/*` and ends with `*/`
   - Remove the `/*` at the start and `*/` at the end
   - Change the image file names (`campus1.jpg`, `campus2.jpg`, etc.) to your actual file names
   - Add or remove image blocks as needed

**Quick Example:**
```javascript
// BEFORE (commented out):
// heroImage.src = './images/hero.jpg';

// AFTER (uncommented):
heroImage.src = './images/my-hero-image.jpg';
heroImage.style.display = 'block';
```

**See `main.js.example` file for a complete working example!**

4. **For Principal's Message:**
   - Add a faculty member with designation "Principal" via Admin Panel
   - Upload their photo
   - The message section will automatically appear on the homepage

## Current Setup

- ✅ Principal's message section is ready (will show when Principal is added to faculty)
- ✅ Homepage images section is ready (uncomment code in `main.js` to use)
- ✅ Hero image placeholder is ready (uncomment code in `main.js` to use)

