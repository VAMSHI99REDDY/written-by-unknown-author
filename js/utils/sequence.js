(function() {
    const canvas = document.getElementById("hero-seq-canvas");
    if (!canvas) return;

    // Use alpha: false for performance since the frames are opaque
    const context = canvas.getContext("2d", { alpha: false });

    // Dimensions can match the standard hero aspect ratio or native video resolution
    canvas.width = 1920;
    canvas.height = 1080;

    const frameCount = 150;
    const currentFrame = index => (
        `assets/images/framess/upscaled_frames/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.png`
    );

    const images = new Array(frameCount);
    const bookSeq = { frame: 0 };

    function render() {
        const img = images[bookSeq.frame];
        if(img && img.complete) {
            context.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
    }

    // Preload first frame immediately to show it
    const firstImg = new Image();
    firstImg.onload = render;
    firstImg.src = currentFrame(0);
    images[0] = firstImg;

    // Sequential loader to prevent network choking with 150 large images
    function preloadImages(startIndex) {
        if (startIndex >= frameCount) return;
        
        // Load in batches of 3 to avoid blocking the browser
        let batchSize = 3;
        let loadedInBatch = 0;
        
        for (let i = 0; i < batchSize; i++) {
            let index = startIndex + i;
            if (index >= frameCount) {
                batchSize = i;
                break;
            }
            
            const img = new Image();
            img.onload = () => {
                loadedInBatch++;
                if (loadedInBatch === batchSize) {
                    // Start next batch when current is done
                    preloadImages(startIndex + batchSize);
                }
            };
            img.onerror = () => {
                loadedInBatch++; // Skip on error so it doesn't get stuck
                if (loadedInBatch === batchSize) {
                    preloadImages(startIndex + batchSize);
                }
            };
            img.src = currentFrame(index);
            images[index] = img;
        }
    }

    // Start background loading after a small delay to let page load first
    setTimeout(() => {
        preloadImages(1);
    }, 500);

    gsap.to(bookSeq, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: "#hero-wrapper",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5
        },
        onUpdate: render
    });
})();
