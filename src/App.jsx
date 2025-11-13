import React, { useState, useRef } from "react";
import { Download, Upload, ImageIcon } from "lucide-react";

export default function ProductImageGenerator() {
  const [productImage, setProductImage] = useState(null);
  const [templateImage, setTemplateImage] = useState(null);
  const [plantCode, setPlantCode] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRef = useRef(null);

  const handleProductImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setProductImage(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTemplateImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setTemplateImage(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateImage = async () => {
    if (!productImage || !templateImage || !plantCode) {
      alert("Please upload both images and enter a plant code");
      return;
    }

    setIsGenerating(true);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = 1024;
    canvas.height = 1024;

    // Load template image
    const template = new Image();
    template.src = templateImage;

    await new Promise((resolve) => {
      template.onload = resolve;
    });

    // Draw template
    ctx.drawImage(template, 0, 0, 1024, 1024);

    // Load and draw product image (scaled to 600x600)
    const product = new Image();
    product.src = productImage;

    await new Promise((resolve) => {
      product.onload = resolve;
    });

    // Position product image in the bottom-right corner
    const productSize = 600;
    const margin = 20; // adjust margin to move it inward
    const productX = canvas.width - productSize - margin;
    const productY = canvas.height - productSize - margin;

    ctx.drawImage(product, productX, productY, productSize, productSize);

    // Add plant code text
    ctx.font = "bold 48px Arial";
    ctx.fillStyle = "#4a5f4e";
    ctx.textAlign = "right";
    ctx.fillText(`#${plantCode}`, 990, 130);

    // Convert canvas to blob and download
    canvas.toBlob(
      (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `plant-${plantCode}.jpg`;
        link.click();
        URL.revokeObjectURL(url);
        setIsGenerating(false);
      },
      "image/jpeg",
      0.95
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-green-700 rounded-full flex items-center justify-center">
              <ImageIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Product Image Generator
              </h1>
              <p className="text-sm text-gray-600">Green Deck Nutritionist</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Template Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Template Image (1024x1024px)
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleTemplateImageUpload}
                  className="hidden"
                  id="template-upload"
                />
                <label
                  htmlFor="template-upload"
                  className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-green-500 transition-colors bg-gray-50"
                >
                  {templateImage ? (
                    <img
                      src={templateImage}
                      alt="Template"
                      className="h-full object-contain"
                    />
                  ) : (
                    <div className="text-center">
                      <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">Upload Template</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Product Image Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Product Image (Square)
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProductImageUpload}
                  className="hidden"
                  id="product-upload"
                />
                <label
                  htmlFor="product-upload"
                  className="flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-green-500 transition-colors bg-gray-50"
                >
                  {productImage ? (
                    <img
                      src={productImage}
                      alt="Product"
                      className="h-full object-contain"
                    />
                  ) : (
                    <div className="text-center">
                      <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">
                        Upload Product Image
                      </p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Plant Code Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Plant Code
              </label>
              <input
                type="text"
                value={plantCode}
                onChange={(e) => setPlantCode(e.target.value)}
                placeholder="e.g., 146"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={generateImage}
              disabled={
                isGenerating || !productImage || !templateImage || !plantCode
              }
              className="w-full bg-green-700 hover:bg-green-800 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Generating...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Generate & Download
                </>
              )}
            </button>
          </div>

          {/* Hidden Canvas */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Instructions */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">
              Instructions:
            </h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Upload your template image (1024x1024px)</li>
              <li>• Upload a square product image</li>
              <li>• Enter the plant code number</li>
              <li>• Click generate to download your image</li>
            </ul>
            <p className="text-xs text-blue-700 mt-2">
              Note: Adjust the X/Y coordinates in the code to match your
              template layout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
