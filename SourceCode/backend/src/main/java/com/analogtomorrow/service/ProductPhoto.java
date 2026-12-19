package com.analogtomorrow.service;

import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

final class ProductPhoto {
    private ProductPhoto() {}

    // Inspect dimensions before decoding, then save only pixels at catalogue resolution.
    static byte[] prepare(MultipartFile file) {
        try (var input = new MemoryCacheImageInputStream(file.getInputStream())) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw invalidPhoto();
            var reader = readers.next();
            try {
                if (!List.of("JPEG", "PNG").contains(reader.getFormatName().toUpperCase())) throw invalidPhoto();
                reader.setInput(input);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if ((long) width * height > 16000000 || width > 6000 || height > 6000) {
                    throw new IllegalArgumentException("Use a photo up to 16 megapixels and 6000 pixels per side.");
                }
                double scale = Math.min(1.0, 1200.0 / Math.max(width, height));
                var output = new BufferedImage(Math.max(1, (int) (width * scale)),
                        Math.max(1, (int) (height * scale)), BufferedImage.TYPE_INT_RGB);
                var graphics = output.createGraphics();
                try {
                    graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
                    graphics.drawImage(reader.read(0), 0, 0, output.getWidth(), output.getHeight(), Color.WHITE, null);
                } finally {
                    graphics.dispose();
                }
                var bytes = new ByteArrayOutputStream();
                ImageIO.write(output, "jpeg", bytes);
                return bytes.toByteArray();
            } finally {
                reader.dispose();
            }
        } catch (IOException ex) {
            throw invalidPhoto();
        }
    }

    private static IllegalArgumentException invalidPhoto() {
        return new IllegalArgumentException("Choose a valid JPEG or PNG photo.");
    }
}
