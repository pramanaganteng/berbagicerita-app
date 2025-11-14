import {
  generateLoaderAbsoluteTemplate,
  generateReportItemTemplate,
  generateReportsListEmptyTemplate,
  generateReportsListErrorTemplate,
} from '../../templates';
import HomePresenter from './home-presenter';
import Map from '../../utils/map';
import * as CityCareAPI from '../../data/api';

export default class HomePage {
  #presenter = null;
  #map = null;

  async render() {
    return `
      <section>
        <div class="reports-list__map__container">
          <div id="map" class="reports-list__map"></div>
          <div id="map-loading-container"></div>
        </div>
      </section>

      <section class="container">
        <h1 class="section-title">Daftar Cerita Teman-Teman</h1>

        <div class="reports-list__container">
          <div id="reports-list"></div>
          <div id="reports-list-loading-container"></div>
        </div>
      </section>
    `;
  }

  async afterRender() {
    this.#presenter = new HomePresenter({
      view: this,
      model: CityCareAPI,
    });

    await this.#presenter.initialGalleryAndMap();
  }

  populateReportsList(message, reports) {
    if (reports.length <= 0) {
      this.populateReportsListEmpty();
      return;
    }

    // Pastikan map sudah siap sebelum menambahka nmarker
    if (!this.#map) {
      console.warn('Map belum siap, tidak bisa menampilkan marker.');
    }

    const html = reports.reduce((accumulator, report) => {
      const lat = report.lat;
      const lng = report.lon;

      // console.log('REPORT POPUP:', report);
      // console.log('Deskripsi di popup:', report.description);

      // Tambahkan marker ke peta
      if (this.#map && lat != null && lng != null) {
        const coordinate = [lat, lng];
        const markerOptions = { alt: report.name ?? 'Anonim' };
        const popupOptions = {
          content: `
            <b>${report.name ?? 'Anonim'}</b><br>
            ${report.description ?? 'Tidak ada deskripsi'}<br>
          `,
        };

        this.#map.addMarker(coordinate, markerOptions, popupOptions);
      } else {
        console.warn('Data postingan tidak memiliki koordinat:', report);
      }

      return accumulator.concat(
        generateReportItemTemplate({
          ...report,
          reporterName: report.name ?? 'Anonim',
        }),
      );
    }, '');

    document.getElementById('reports-list').innerHTML = `
      <div class="reports-list">${html}</div>
    `;
  }

  populateReportsListEmpty() {
    document.getElementById('reports-list').innerHTML = generateReportsListEmptyTemplate();
  }

  populateReportsListError(message) {
    document.getElementById('reports-list').innerHTML = generateReportsListErrorTemplate(message);
  }

  async initialMap() {
    this.#map = await Map.build('#map', {
      zoom: 10,
      locate: true,
    });
  }

  showMapLoading() {
    document.getElementById('map-loading-container').innerHTML = generateLoaderAbsoluteTemplate();
  }

  hideMapLoading() {
    document.getElementById('map-loading-container').innerHTML = '';
  }

  showLoading() {
    document.getElementById('reports-list-loading-container').innerHTML =
      generateLoaderAbsoluteTemplate();
  }

  hideLoading() {
    document.getElementById('reports-list-loading-container').innerHTML = '';
  }

  get mapInstance() {
    return this.#map;
  }
}
