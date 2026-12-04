const PDFDocument = require('pdfkit');

class PdfGenerator {
  generarBuffer(personas, { correoSolicitante, fechaGeneracion }) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 50, bottom: 55, left: 50, right: 50 },
          bufferPages: true,
          info: {
            Title: 'Reporte de Personal Activo',
            Author: 'Microservicio de Reportes - SENA'
          }
        });

        const fragmentos = [];
        doc.on('data', (chunk) => fragmentos.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(fragmentos)));
        doc.on('error', (err) => reject(err));

        const anchoUtil = doc.page.width - 100;
        const limiteInferior = doc.page.height - 65;

        // Encabezado institucional del reporte
        doc
          .rect(50, 45, anchoUtil, 72)
          .fill('#0f172a');

        doc
          .fillColor('#ffffff')
          .font('Helvetica-Bold')
          .fontSize(17)
          .text('Reporte de Personal Activo', 65, 57, { width: anchoUtil - 30, align: 'left' });

        doc
          .fillColor('#cbd5e1')
          .font('Helvetica')
          .fontSize(9.5)
          .text(`Fecha y hora de generación: ${fechaGeneracion}`, 65, 81, { width: anchoUtil - 30 })
          .text(
            `Solicitado por: ${correoSolicitante}   |   Total de personas activas: ${personas.length}`,
            65,
            96,
            { width: anchoUtil - 30 }
          );

        doc.y = 132;
        doc.fillColor('#1e293b');

        if (personas.length === 0) {
          doc
            .roundedRect(50, doc.y + 10, anchoUtil, 60, 6)
            .strokeColor('#94a3b8')
            .lineWidth(1)
            .stroke();

          doc
            .font('Helvetica-Bold')
            .fontSize(12)
            .fillColor('#334155')
            .text(
              'No se encontraron personas activas registradas en el sistema.',
              65,
              doc.y + 33,
              { width: anchoUtil - 30, align: 'center' }
            );
        } else {
          personas.forEach((persona, indice) => {
            const cantTel = Math.max(1, persona.telefonos.length);
            const cantPerf = Math.max(1, persona.perfiles.length);
            const altoEstimado = 78 + cantTel * 15 + cantPerf * 16;

            if (doc.y + altoEstimado > limiteInferior) {
              doc.addPage();
              doc.y = 50;
            }

            const inicioY = doc.y;

            // Franja del nombre de la persona
            doc
              .rect(50, inicioY, anchoUtil, 24)
              .fill('#e2e8f0');

            doc
              .fillColor('#0f172a')
              .font('Helvetica-Bold')
              .fontSize(11.5)
              .text(`${indice + 1}. ${persona.nombreCompleto}`, 60, inicioY + 6, {
                width: anchoUtil - 120
              });

            doc
              .fillColor('#475569')
              .font('Helvetica')
              .fontSize(9.5)
              .text(`ID #${persona.id}`, 50, inicioY + 7, {
                width: anchoUtil - 10,
                align: 'right'
              });

            doc.y = inicioY + 30;

            // Datos demograficos principales
            doc
              .fillColor('#1e293b')
              .font('Helvetica')
              .fontSize(10)
              .text(
                `Fecha de nacimiento: ${persona.fechaNacimiento}   •   Edad: ${persona.edad} años   •   Ciudad: ${persona.ciudad}`,
                60,
                doc.y,
                { width: anchoUtil - 20 }
              );

            doc.moveDown(0.45);

            // Seccion Telefonos
            doc
              .font('Helvetica-Bold')
              .fontSize(9.5)
              .fillColor('#0f172a')
              .text('Teléfonos:', 60, doc.y, { width: anchoUtil - 20 });

            if (!persona.tieneTelefonos()) {
              doc
                .font('Helvetica-Oblique')
                .fontSize(9.5)
                .fillColor('#64748b')
                .text('Sin registros', 74, doc.y, { width: anchoUtil - 34 });
            } else {
              for (const tel of persona.telefonos) {
                if (doc.y + 18 > limiteInferior) {
                  doc.addPage();
                  doc.y = 50;
                }
                const estadoTexto = tel.activo ? 'Activo' : 'Inactivo';
                doc
                  .font('Helvetica')
                  .fontSize(9.5)
                  .fillColor('#334155')
                  .text(`• ${tel.numero}  (${tel.tipo} - ${estadoTexto})`, 74, doc.y, {
                    width: anchoUtil - 34
                  });
              }
            }

            doc.moveDown(0.35);

            // Seccion Perfiles sociales
            if (doc.y + 30 > limiteInferior) {
              doc.addPage();
              doc.y = 50;
            }

            doc
              .font('Helvetica-Bold')
              .fontSize(9.5)
              .fillColor('#0f172a')
              .text('Perfiles en redes sociales:', 60, doc.y, { width: anchoUtil - 20 });

            if (!persona.tienePerfiles()) {
              doc
                .font('Helvetica-Oblique')
                .fontSize(9.5)
                .fillColor('#64748b')
                .text('Sin registros', 74, doc.y, { width: anchoUtil - 34 });
            } else {
              for (const perfil of persona.perfiles) {
                const textoLinea = `• ${perfil.redSocial}: ${perfil.urlPerfil}`;
                const altoLinea = doc.heightOfString(textoLinea, { width: anchoUtil - 34 });
                if (doc.y + altoLinea + 6 > limiteInferior) {
                  doc.addPage();
                  doc.y = 50;
                }
                doc
                  .font('Helvetica')
                  .fontSize(9.5)
                  .fillColor('#334155')
                  .text(textoLinea, 74, doc.y, { width: anchoUtil - 34 });
              }
            }

            doc.moveDown(0.6);
            doc
              .moveTo(50, doc.y)
              .lineTo(50 + anchoUtil, doc.y)
              .strokeColor('#cbd5e1')
              .lineWidth(0.6)
              .stroke();
            doc.moveDown(0.6);
          });
        }

        // Numeracion "Pagina X de Y" sobre todas las paginas generadas
        const rango = doc.bufferedPageRange();
        for (let i = 0; i < rango.count; i += 1) {
          doc.switchToPage(i);
          doc
            .font('Helvetica')
            .fontSize(8.5)
            .fillColor('#64748b')
            .text(
              `Página ${i + 1} de ${rango.count}`,
              50,
              doc.page.height - 38,
              {
                width: anchoUtil,
                align: 'center',
                lineBreak: false
              }
            );
        }

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = new PdfGenerator();
