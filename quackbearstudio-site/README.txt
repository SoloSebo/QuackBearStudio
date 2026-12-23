QUACK BEAR STUDIO - static website (English / French)

UPLOAD: copy everything in this folder (index.html, the other .html files, and the assets folder)
into the public_html folder of your host (GoDaddy: cPanel > File Manager > public_html).
No database or special software is needed. index.html is the home page.

EDITING TEXT: open any .html file in a text editor. Every translatable element looks like
    <p data-fr="French text here">English text here</p>
Change the English between the tags and the French inside data-fr="...".

EDITING THE MENU / FOOTER (all pages at once): assets/js/main.js (top of the file).
EDITING COLORS / LAYOUT: assets/css/style.css (colors are the variables at the top).
ADDING A SCREENSHOT: put the image in assets/img and copy one <figure>...</figure> block in a page.

ADS: if you use app-ads.txt, upload it to the ROOT of the site (public_html/app-ads.txt).
