const fs = require('fs');

const htmlContent = fs.readFileSync('.stitch/designs/dashboard.html', 'utf8');

// Extract everything between <main...> and </main>
const mainMatch = htmlContent.match(/<main[^>]*>([\s\S]*?)<\/main>/);

if (!mainMatch) {
    console.error('Could not find <main> in the HTML.');
    process.exit(1);
}

let jsxContent = `<main className="flex-1 p-6 md:p-8 bg-slate-50 min-h-screen overflow-y-auto">
${mainMatch[1]}
</main>`;

// Convert HTML to JSX
jsxContent = jsxContent
    .replace(/class="/g, 'className="')
    .replace(/<!--([\s\S]*?)-->/g, '{/* $1 */}')
    .replace(/<input([^>]+?)>/g, '<input$1 />')
    .replace(/<img([^>]+?)>/g, '<img$1 />')
    .replace(/style="([^"]*)"/g, (match, styleString) => {
        // Very basic inline style converter for font-variation-settings
        if (styleString.includes('font-variation-settings')) {
            return `style={{ fontVariationSettings: "'FILL' 1" }}`;
        }
        return match;
    });

const tsxPath = 'src/pages/Dashboard.tsx';
let tsxContent = fs.readFileSync(tsxPath, 'utf8');

// Replace everything inside return ( ... )
tsxContent = tsxContent.replace(/return \([\s\S]*?\);\n}/, `return (\n${jsxContent}\n);\n}`);

fs.writeFileSync(tsxPath, tsxContent);
console.log('Successfully updated Dashboard.tsx with Stitch HTML');
