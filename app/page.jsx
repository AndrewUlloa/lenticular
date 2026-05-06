'use client';

import { useEffect } from 'react';

export default function Page() {
  useEffect(() => {
    const imageUrls = ['/images/1.png', '/images/2.png', '/images/3.png'];

    let gridWidth = 8;
    let rowHeight = 40;
    let rowOffset = 4;
    let animSpeed = 1;
    let maxAngle = 45;

    const stage = document.getElementById('stage');
    const cvsComposite = document.getElementById('composite');
    const ctxComposite = cvsComposite.getContext('2d');
    const cvsBarrier = document.getElementById('barrier');
    const ctxBarrier = cvsBarrier.getContext('2d');

    const overlay = document.getElementById('overlay');
    const startBtn = document.getElementById('startBtn');
    const uiContainer = document.getElementById('uiContainer');
    const settingsPanel = document.getElementById('settingsPanel');

    const uploadBtn = document.getElementById('uploadBtn');
    const settingsBtn = document.getElementById('settingsBtn');
    const aboutBtn = document.getElementById('aboutBtn');
    const hideBtn = document.getElementById('hideBtn');
    const aboutModal = document.getElementById('aboutModal');
    const closeAbout = document.getElementById('closeAbout');
    const uploadModal = document.getElementById('uploadModal');
    const closeUpload = document.getElementById('closeUpload');
    const applyUpload = document.getElementById('applyUpload');
    const imageFiles = document.getElementById('imageFiles');
    const fileCount = document.getElementById('fileCount');

    const gridWidthSlider = document.getElementById('gridWidthSlider');
    const rowHeightSlider = document.getElementById('rowHeightSlider');
    const rowOffsetSlider = document.getElementById('rowOffsetSlider');
    const animSpeedSlider = document.getElementById('animSpeedSlider');
    const maxAngleSlider = document.getElementById('maxAngleSlider');
    const gridWidthVal = document.getElementById('gridWidthVal');
    const rowHeightVal = document.getElementById('rowHeightVal');
    const rowOffsetVal = document.getElementById('rowOffsetVal');
    const animSpeedVal = document.getElementById('animSpeedVal');
    const maxAngleVal = document.getElementById('maxAngleVal');

    let width = 800;
    let height = 800;
    let images = [];
    let loadedCount = 0;
    let currentProgress = 0;

    let settingsOpen = false;

    const onUpload = () => uploadModal.classList.add('open');
    const onSettings = () => {
      settingsOpen = !settingsOpen;
      if (settingsOpen) {
        settingsPanel.classList.add('open');
        settingsBtn.classList.add('active');
      } else {
        settingsPanel.classList.remove('open');
        settingsBtn.classList.remove('active');
      }
    };
    const onAbout = () => aboutModal.classList.add('open');
    const onCloseAbout = () => aboutModal.classList.remove('open');
    const onAboutModalClick = (e) => {
      if (e.target === aboutModal) aboutModal.classList.remove('open');
    };
    const onCloseUpload = () => uploadModal.classList.remove('open');
    const onUploadModalClick = (e) => {
      if (e.target === uploadModal) uploadModal.classList.remove('open');
    };
    const onFilesChange = () => {
      const numFiles = imageFiles.files.length;
      fileCount.textContent = `${numFiles} file${numFiles !== 1 ? 's' : ''} selected`;
      if (numFiles === 3) {
        applyUpload.disabled = false;
        fileCount.style.color = '#0f0';
      } else {
        applyUpload.disabled = true;
        fileCount.style.color = numFiles > 3 ? '#f00' : '#aaa';
      }
    };
    const onApplyUpload = () => {
      if (imageFiles.files.length !== 3) return;
      const files = Array.from(imageFiles.files);
      images = [];
      loadedCount = 0;
      files.forEach((file) => {
        const img = new Image();
        const reader = new FileReader();
        reader.onload = (e) => {
          img.src = e.target.result;
          img.onload = () => {
            loadedCount++;
            if (loadedCount === 3) {
              init();
              uploadModal.classList.remove('open');
            }
          };
        };
        reader.readAsDataURL(file);
        images.push(img);
      });
    };
    const onHide = (e) => {
      e.stopPropagation();
      uiContainer.classList.add('hidden');
    };
    const onBodyClick = () => {
      if (
        uiContainer.classList.contains('hidden') &&
        !aboutModal.classList.contains('open') &&
        !uploadModal.classList.contains('open')
      ) {
        uiContainer.classList.remove('hidden');
      }
    };

    uploadBtn.addEventListener('click', onUpload);
    settingsBtn.addEventListener('click', onSettings);
    aboutBtn.addEventListener('click', onAbout);
    closeAbout.addEventListener('click', onCloseAbout);
    aboutModal.addEventListener('click', onAboutModalClick);
    closeUpload.addEventListener('click', onCloseUpload);
    uploadModal.addEventListener('click', onUploadModalClick);
    imageFiles.addEventListener('change', onFilesChange);
    applyUpload.addEventListener('click', onApplyUpload);
    hideBtn.addEventListener('click', onHide);
    document.body.addEventListener('click', onBodyClick);

    const onGridWidth = (e) => {
      gridWidth = parseInt(e.target.value);
      gridWidthVal.textContent = gridWidth;
      rebuild();
    };
    const onRowHeight = (e) => {
      rowHeight = parseInt(e.target.value);
      rowHeightVal.textContent = rowHeight;
      rebuild();
    };
    const onRowOffset = (e) => {
      rowOffset = parseInt(e.target.value);
      rowOffsetVal.textContent = rowOffset;
      rebuild();
    };
    const onAnimSpeed = (e) => {
      animSpeed = parseFloat(e.target.value);
      animSpeedVal.textContent = animSpeed.toFixed(1);
    };
    const onMaxAngle = (e) => {
      maxAngle = parseInt(e.target.value);
      maxAngleVal.textContent = maxAngle;
    };

    gridWidthSlider.addEventListener('input', onGridWidth);
    rowHeightSlider.addEventListener('input', onRowHeight);
    rowOffsetSlider.addEventListener('input', onRowOffset);
    animSpeedSlider.addEventListener('input', onAnimSpeed);
    maxAngleSlider.addEventListener('input', onMaxAngle);

    function rebuild() {
      if (images.length === imageUrls.length && images[0].complete) {
        createComposite();
        createBarrier((currentProgress * gridWidth) % gridWidth);
      }
    }

    function preload() {
      imageUrls.forEach((url) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = url;
        img.onload = () => {
          loadedCount++;
          if (loadedCount === imageUrls.length) init();
        };
        images.push(img);
      });
    }

    function init() {
      width = Math.min(...images.map((img) => img.width));
      height = Math.min(...images.map((img) => img.height));

      cvsComposite.width = width;
      cvsComposite.height = height;
      cvsBarrier.width = width;
      cvsBarrier.height = height;

      cvsComposite.style.position = 'relative';
      cvsBarrier.style.position = 'absolute';
      cvsBarrier.style.top = '0';
      cvsBarrier.style.left = '0';

      createComposite();
      createBarrier(0);
    }

    function createComposite() {
      ctxComposite.clearRect(0, 0, width, height);
      const numImages = images.length;
      const numStrips = Math.ceil(width / gridWidth) + 1;
      const sliceWidth = gridWidth / numImages;
      const numRows = Math.ceil(height / rowHeight);

      for (let row = 0; row < numRows; row++) {
        const y = row * rowHeight;
        const xShift = row % 2 === 0 ? 0 : rowOffset;
        for (let i = -1; i < numStrips; i++) {
          const xBase = i * gridWidth + xShift;
          for (let j = 0; j < numImages; j++) {
            const img = images[j];
            const dx = xBase + j * sliceWidth;
            const offsetX = (img.width - width) / 2;
            const offsetY = (img.height - height) / 2;
            ctxComposite.drawImage(
              img,
              offsetX + dx, offsetY + y, sliceWidth, rowHeight,
              dx, y, sliceWidth, rowHeight,
            );
          }
        }
      }
    }

    function createBarrier(offsetX) {
      ctxBarrier.clearRect(0, 0, width, height);
      ctxBarrier.fillStyle = 'black';
      const numImages = images.length;
      const sliceWidth = gridWidth / numImages;
      const barWidth = gridWidth - sliceWidth;
      const totalBars = Math.ceil(width / gridWidth) + 2;
      const numRows = Math.ceil(height / rowHeight);

      for (let row = 0; row < numRows; row++) {
        const y = row * rowHeight;
        const xShift = row % 2 === 0 ? 0 : rowOffset;
        for (let i = -1; i < totalBars; i++) {
          const x = i * gridWidth + offsetX + xShift;
          ctxBarrier.fillRect(x, y, barWidth, rowHeight);
        }
      }
    }

    function update(progress) {
      currentProgress = progress;
      const shift = progress * gridWidth;
      createBarrier(shift % gridWidth);
    }

    function handleOrientation(e) {
      const gamma = e.gamma || 0;
      const clampedGamma = Math.max(-maxAngle, Math.min(maxAngle, gamma));
      const p = (clampedGamma + maxAngle) / (maxAngle * 2);
      requestAnimationFrame(() => update(p * imageUrls.length * animSpeed));
    }

    function handleMouse(e) {
      const p = e.clientX / window.innerWidth;
      requestAnimationFrame(() => update(p * imageUrls.length * animSpeed));
    }

    preload();

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const onStart = () => {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        DeviceOrientationEvent.requestPermission().then((r) => {
          if (r === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation);
            overlay.classList.add('hidden');
          }
        });
      } else {
        window.addEventListener('deviceorientation', handleOrientation);
        overlay.classList.add('hidden');
      }
    };

    if (!isTouch) {
      overlay.classList.add('hidden');
      window.addEventListener('mousemove', handleMouse);
    } else {
      startBtn.addEventListener('click', onStart);
    }

    return () => {
      uploadBtn.removeEventListener('click', onUpload);
      settingsBtn.removeEventListener('click', onSettings);
      aboutBtn.removeEventListener('click', onAbout);
      closeAbout.removeEventListener('click', onCloseAbout);
      aboutModal.removeEventListener('click', onAboutModalClick);
      closeUpload.removeEventListener('click', onCloseUpload);
      uploadModal.removeEventListener('click', onUploadModalClick);
      imageFiles.removeEventListener('change', onFilesChange);
      applyUpload.removeEventListener('click', onApplyUpload);
      hideBtn.removeEventListener('click', onHide);
      document.body.removeEventListener('click', onBodyClick);
      gridWidthSlider.removeEventListener('input', onGridWidth);
      rowHeightSlider.removeEventListener('input', onRowHeight);
      rowOffsetSlider.removeEventListener('input', onRowOffset);
      animSpeedSlider.removeEventListener('input', onAnimSpeed);
      maxAngleSlider.removeEventListener('input', onMaxAngle);
      window.removeEventListener('mousemove', handleMouse);
      window.removeEventListener('deviceorientation', handleOrientation);
      startBtn.removeEventListener('click', onStart);
    };
  }, []);

  return (
    <>
      <div id="overlay">
        <button id="startBtn">ENTER</button>
      </div>

      <div id="aboutModal">
        <div id="aboutContent">
          <h2>Lenticular</h2>
          <p>A digital recreation of those nostalgic lenticular stickers that change as you tilt them.</p>
          <p>
            <strong>How to use:</strong>
            <br />• Mobile: Tilt your device left/right
            <br />• Desktop: Move your mouse
            <br />• Tap screen to show hidden menu
          </p>
          <p>
            <strong>Made by:</strong>
            <br />
            <a href="https://x.com/obtainer" target="_blank" rel="noreferrer">@obtainer</a>
          </p>
          <p>
            <strong>Inspired by:</strong>
            <br />
            <a href="https://x.com/kitasenjudesign/status/1625453194544578562" target="_blank" rel="noreferrer">@kitasenjudesign</a>
          </p>
          <p>
            <strong>Source code:</strong>
            <br />
            <a href="https://github.com/obta1ner/lenticular" target="_blank" rel="noreferrer">GitHub</a>
          </p>
          <button id="closeAbout">CLOSE</button>
        </div>
      </div>

      <div id="uploadModal">
        <div id="uploadContent">
          <h2>Upload Images</h2>
          <div className="upload-warning">
            ⚠ Select exactly 3 images. Works best when all images have the same resolution. If resolutions differ, output will be cropped to the smallest image dimensions.
          </div>
          <div className="upload-slot">
            <label>Choose 3 Images:</label>
            <input type="file" id="imageFiles" accept="image/*" multiple />
            <div className="file-count" id="fileCount">0 files selected</div>
          </div>
          <div id="uploadButtons">
            <button id="applyUpload" disabled>APPLY</button>
            <button id="closeUpload">CANCEL</button>
          </div>
        </div>
      </div>

      <div id="uiContainer">
        <div id="settingsPanel">
          <div id="settingsContent">
            <label>
              Grid Width: <span id="gridWidthVal" className="slider-value">8</span>
              <input type="range" id="gridWidthSlider" min="1" max="100" defaultValue="8" />
            </label>
            <label>
              Row Height: <span id="rowHeightVal" className="slider-value">40</span>
              <input type="range" id="rowHeightSlider" min="5" max="100" defaultValue="40" />
            </label>
            <label>
              Row Offset: <span id="rowOffsetVal" className="slider-value">4</span>
              <input type="range" id="rowOffsetSlider" min="0" max="50" defaultValue="4" />
            </label>
            <label>
              Animation Speed: <span id="animSpeedVal" className="slider-value">1</span>
              <input type="range" id="animSpeedSlider" min="0.1" max="3" step="0.1" defaultValue="1" />
            </label>
            <label>
              Max Tilt Angle: <span id="maxAngleVal" className="slider-value">45</span>
              <input type="range" id="maxAngleSlider" min="5" max="90" defaultValue="45" />
            </label>
          </div>
        </div>

        <div id="buttonPanel">
          <button className="control-btn" id="uploadBtn">UPLOAD IMAGES</button>
          <button className="control-btn" id="settingsBtn">SETTINGS</button>
          <button className="control-btn" id="aboutBtn">ABOUT</button>
          <button className="control-btn" id="hideBtn">HIDE MENU</button>
        </div>
      </div>

      <div id="stage">
        <canvas id="composite"></canvas>
        <canvas id="barrier"></canvas>
      </div>
    </>
  );
}
