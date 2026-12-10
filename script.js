
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // LEDGER INTERNATIONAL
    // SALES WEBSITE
    // ==========================================

    const $ = selector => document.querySelector(selector);
    const $$ = selector => document.querySelectorAll(selector);

    const WHATSAPP_NUMBER = "2349017470956";

    // ==========================================
    // CURRENCY CONFIGURATION
    // ==========================================

    const CURRENCIES = {
        GBP: {
            locale: "en-GB",
            symbol: "£",
            name: "British pounds"
        },
        USD: {
            locale: "en-US",
            symbol: "$",
            name: "US dollars"
        },
        EUR: {
            locale: "en-IE",
            symbol: "€",
            name: "euros"
        },
        CAD: {
            locale: "en-CA",
            symbol: "C$",
            name: "Canadian dollars"
        },
        AUD: {
            locale: "en-AU",
            symbol: "A$",
            name: "Australian dollars"
        },
        ZAR: {
            locale: "en-ZA",
            symbol: "R",
            name: "South African rand"
        },
        NGN: {
            locale: "en-NG",
            symbol: "₦",
            name: "Nigerian naira"
        }
    };

    function formatMoney(amount, currency = "GBP", decimals = 2) {

        const config = CURRENCIES[currency] || CURRENCIES.GBP;

        const formatted = new Intl.NumberFormat(config.locale, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(amount);

        return config.symbol + formatted;
    }

    // ==========================================
    // MOBILE NAVIGATION
    // ==========================================

    const menuToggle = $("#menu-toggle");
    const navLinks = $("#nav-links");

    function closeMenu() {

        if (!menuToggle || !navLinks) return;

        navLinks.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.setAttribute(
            "aria-label",
            "Open navigation"
        );
    }

    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", () => {

            const isOpen = navLinks.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation" : "Open navigation"
            );
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("click", event => {

            if (
                !navLinks.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                closeMenu();
            }
        });

        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 950) {
                closeMenu();
            }
        });
    }

    // ==========================================
    // INTERACTIVE DASHBOARD PREVIEW
    // ==========================================

    const previewCurrency = $("#preview-currency");

    function updateDashboardPreview() {

        const currency = previewCurrency?.value || "GBP";

        $$("[data-money]").forEach(element => {

            const amount = Number(element.dataset.money);

            if (!Number.isFinite(amount)) return;

            element.textContent = formatMoney(
                amount,
                currency
            );
        });
    }

    previewCurrency?.addEventListener(
        "change",
        updateDashboardPreview
    );

    updateDashboardPreview();

    // ==========================================
    // DEPOSIT CALCULATOR
    // ==========================================

    const calculatorCurrency = $("#calculator-currency");

    const orderInput = $("#order-value");
    const depositInput = $("#deposit-value");

    const balanceOutput = $("#calculated-balance");
    const statusOutput = $("#calculated-status");
    const percentOutput = $("#calculated-percent");
    const progressOutput = $("#calculated-progress");
    const calculatorError = $("#calculator-error");

    // Convert decimal amounts into integer minor units.
    // This avoids floating-point subtraction errors.

    function parseMinorUnits(value) {

        const text = String(value).trim();

        if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
            return null;
        }

        const [whole, fraction = ""] = text.split(".");

        const minorUnits = Number(
            whole + fraction.padEnd(2, "0")
        );

        if (
            !Number.isSafeInteger(minorUnits) ||
            minorUnits < 0 ||
            minorUnits > 100000000000
        ) {
            return null;
        }

        return minorUnits;
    }

    function showCalculatorError(message) {

        if (!calculatorError) return;

        calculatorError.textContent = message;
        calculatorError.hidden = false;

        balanceOutput.textContent = "—";
        statusOutput.textContent = "Invalid amount";
        percentOutput.textContent = "—";
        progressOutput.style.width = "0%";
    }

    function clearCalculatorError() {

        if (!calculatorError) return;

        calculatorError.hidden = true;
        calculatorError.textContent = "";
    }

    function updateCalculator() {

        if (
            !orderInput ||
            !depositInput ||
            !balanceOutput ||
            !statusOutput ||
            !percentOutput ||
            !progressOutput
        ) {
            return;
        }

        const currency = calculatorCurrency?.value || "GBP";

        const config = CURRENCIES[currency] || CURRENCIES.GBP;

        $("#order-symbol").textContent = config.symbol;
        $("#deposit-symbol").textContent = config.symbol;

        const orderValue = parseMinorUnits(orderInput.value);

        const depositValue = parseMinorUnits(
            depositInput.value
        );

        if (orderValue === null || orderValue <= 0) {

            showCalculatorError(
                "Enter a valid positive order value with no more than two decimal places."
            );

            return;
        }

        if (depositValue === null) {

            showCalculatorError(
                "Enter a valid payment amount of zero or more."
            );

            return;
        }

        if (depositValue > orderValue) {

            showCalculatorError(
                "Payments received cannot exceed the total order value."
            );

            return;
        }

        clearCalculatorError();

        const remaining = orderValue - depositValue;

        const percentage = (
            depositValue / orderValue
        ) * 100;

        let paymentStatus = "Part paid";

        if (depositValue === 0) {
            paymentStatus = "Unpaid";
        } else if (remaining === 0) {
            paymentStatus = "Paid in full";
        }

        balanceOutput.textContent = formatMoney(
            remaining / 100,
            currency
        );

        statusOutput.textContent = paymentStatus;

        percentOutput.textContent =
            Number(percentage.toFixed(1)) + "%";

        progressOutput.style.width =
            Math.min(100, Math.max(0, percentage)) + "%";
    }

    orderInput?.addEventListener(
        "input",
        updateCalculator
    );

    depositInput?.addEventListener(
        "input",
        updateCalculator
    );

    calculatorCurrency?.addEventListener(
        "change",
        updateCalculator
    );

    updateCalculator();

    // ==========================================
    // INTERNATIONAL REGIONAL PRICING
    // ==========================================

    const REGIONAL_PRICING = {

        GB: {
            country: "United Kingdom",
            currency: "GBP",
            price: 149
        },

        US: {
            country: "United States",
            currency: "USD",
            price: 199
        },

        CA: {
            country: "Canada",
            currency: "CAD",
            price: 249
        },

        AU: {
            country: "Australia",
            currency: "AUD",
            price: 299
        },

        EU: {
            country: "Euro area",
            currency: "EUR",
            price: 179
        },

        ZA: {
            country: "South Africa",
            currency: "ZAR",
            price: 1999
        },

        NG: {
            country: "Nigeria",
            currency: "NGN",
            price: 100000
        }
    };

    const pricingRegion = $("#pricing-region");

    const regionalPrice = $("#regional-price");

    const pricingCurrencyNote = $("#pricing-currency-note");

    const purchaseButton = $("#purchase-button");

    function updatePricing() {

        const region = pricingRegion?.value || "GB";

        const pricing =
            REGIONAL_PRICING[region] ||
            REGIONAL_PRICING.GB;

        const formattedPrice = formatMoney(
            pricing.price,
            pricing.currency,
            0
        );

        if (regionalPrice) {
            regionalPrice.textContent = formattedPrice;
        }

        if (pricingCurrencyNote) {

            pricingCurrencyNote.textContent =
                "Pricing shown in " +
                CURRENCIES[pricing.currency].name +
                " (" + pricing.currency + ").";
        }

        if (purchaseButton) {

            const message = [
                "Hello Ledger International!",
                "",
                "I'm interested in purchasing Ledger for my business.",
                "",
                "Market: " + pricing.country,
                "Listed price: " + formattedPrice +
                    " (" + pricing.currency + ")",
                "",
                "Business name:",
                "Type of business:",
                "",
                "I'd like to learn more about the setup and purchase process."
            ].join("\n");

            purchaseButton.href =
                "https://wa.me/" +
                WHATSAPP_NUMBER +
                "?text=" +
                encodeURIComponent(message);
        }
    }

    pricingRegion?.addEventListener(
        "change",
        updatePricing
    );

    updatePricing();

    // ==========================================
    // PRODUCT SCREENSHOT GALLERY
    // ==========================================

    const PRODUCTS = {

        dashboard: {

            image: "assets/dashboard.png",

            alt: "Ledger International financial dashboard",

            title: "Your financial overview",

            description:
                "See recorded order values, received payments and outstanding balances in one workspace.",

            caption:
                "A clear overview of your recorded customer payments."
        },

        orders: {

            image: "assets/orders.png",

            alt: "Ledger International customer order management",

            title: "Every customer. Every order.",

            description:
                "Manage customer details, agreed prices, payment deadlines and complete deposit histories.",

            caption:
                "Track unpaid, partially paid, fully paid and overdue orders."
        },

        reports: {

            image: "assets/reports.png",

            alt: "Ledger International monthly financial reports",

            title: "Understand your payment activity",

            description:
                "Explore monthly transactions, payment activity and recorded order values.",

            caption:
                "Review your recorded payments and export monthly reports."
        },

        receipt: {

            image: "assets/receipt.png",

            alt: "Ledger International branded customer receipt",

            title: "Professional receipts, made simple",

            description:
                "Create personalized receipts and customer order statements with your own business branding.",

            caption:
                "Print professional receipts or save them as PDF documents."
        }
    };

    const productImage = $("#product-image");

    const productPlaceholder = $("#product-placeholder");

    const productTitle = $("#product-title");

    const productDescription = $("#product-description");

    const productCaption = $("#product-caption");

    const expandProduct = $("#expand-product");

    const productTabs = $$(".product-tab");

    let activeProduct = "dashboard";

    let galleryRequest = 0;

    function showProduct(key) {

        const product = PRODUCTS[key];

        if (!product) return;

        activeProduct = key;

        const currentRequest = ++galleryRequest;

        productTabs.forEach(tab => {

            const active = tab.dataset.product === key;

            tab.classList.toggle("active", active);

            tab.setAttribute(
                "aria-selected",
                String(active)
            );

            tab.tabIndex = active ? 0 : -1;
        });

        if (productTitle) {
            productTitle.textContent = product.title;
        }

        if (productDescription) {
            productDescription.textContent =
                product.description;
        }

        if (productCaption) {
            productCaption.textContent =
                product.caption;
        }

        if (productImage) {
            productImage.hidden = true;
        }

        if (productPlaceholder) {
            productPlaceholder.hidden = false;
        }

        if (expandProduct) {
            expandProduct.hidden = true;
        }

        const testImage = new Image();

        testImage.onload = () => {

            if (currentRequest !== galleryRequest) {
                return;
            }

            if (!productImage) return;

            productImage.src = product.image;
            productImage.alt = product.alt;
            productImage.hidden = false;

            if (productPlaceholder) {
                productPlaceholder.hidden = true;
            }

            if (expandProduct) {
                expandProduct.hidden = false;
            }
        };

        testImage.onerror = () => {

            if (currentRequest !== galleryRequest) {
                return;
            }

            if (productImage) {
                productImage.hidden = true;
            }

            if (productPlaceholder) {
                productPlaceholder.hidden = false;
            }

            if (expandProduct) {
                expandProduct.hidden = true;
            }
        };

        testImage.src = product.image;
    }

    productTabs.forEach((tab, index) => {

        tab.addEventListener("click", () => {

            showProduct(tab.dataset.product);
        });

        tab.addEventListener("keydown", event => {

            let nextIndex = index;

            if (event.key === "ArrowRight") {

                nextIndex =
                    (index + 1) % productTabs.length;

            } else if (event.key === "ArrowLeft") {

                nextIndex =
                    (index - 1 + productTabs.length) %
                    productTabs.length;

            } else if (event.key === "Home") {

                nextIndex = 0;

            } else if (event.key === "End") {

                nextIndex = productTabs.length - 1;

            } else {

                return;
            }

            event.preventDefault();

            productTabs[nextIndex].focus();

            showProduct(
                productTabs[nextIndex].dataset.product
            );
        });
    });

    showProduct(activeProduct);

    // ==========================================
    // SCREENSHOT LIGHTBOX
    // ==========================================

    const lightbox = $("#image-lightbox");

    const lightboxImage = $("#lightbox-image");

    const closeLightbox = $("#close-lightbox");

    function openLightbox() {

        if (
            !lightbox ||
            !lightboxImage ||
            !productImage ||
            productImage.hidden
        ) {
            return;
        }

        const product = PRODUCTS[activeProduct];

        if (!product) return;

        lightboxImage.src = product.image;
        lightboxImage.alt = product.alt;

        if (!lightbox.open) {
            lightbox.showModal();
        }
    }

    function hideLightbox() {

        if (lightbox?.open) {
            lightbox.close();
        }
    }

    expandProduct?.addEventListener(
        "click",
        openLightbox
    );

    productImage?.addEventListener(
        "click",
        openLightbox
    );

    closeLightbox?.addEventListener(
        "click",
        hideLightbox
    );

    lightbox?.addEventListener("click", event => {

        if (event.target !== lightbox) return;

        const rect = lightbox.getBoundingClientRect();

        const outside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;

        if (outside) {
            hideLightbox();
        }
    });

    // ==========================================
    // FAQ ACCORDION
    // ==========================================

    const faqItems = $$(".faq-list details");

    faqItems.forEach(item => {

        item.addEventListener("toggle", () => {

            if (!item.open) return;

            faqItems.forEach(other => {

                if (other !== item && other.open) {
                    other.open = false;
                }
            });
        });
    });

    // ==========================================
    // SCROLL REVEAL ANIMATIONS
    // ==========================================

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const revealElements = $$(".reveal");

    if (
        "IntersectionObserver" in window &&
        !reducedMotion
    ) {

        const observer = new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "visible"
                        );

                        observer.unobserve(entry.target);
                    }
                });
            },

            {
                threshold: 0.08,
                rootMargin: "0px 0px -20px 0px"
            }
        );

        revealElements.forEach(element => {
            observer.observe(element);
        });

        document.body.classList.add(
            "animations-ready"
        );

    } else {

        revealElements.forEach(element => {
            element.classList.add("visible");
        });
    }

    // ==========================================
    // AUTOMATIC COPYRIGHT YEAR
    // ==========================================

    const currentYear = $("#current-year");

    if (currentYear) {

        currentYear.textContent =
            new Date().getFullYear();
    }

    // ==========================================
    // INITIALIZATION COMPLETE
    // ==========================================

    console.log(
        "Ledger International — Sales website initialized."
    );

});
