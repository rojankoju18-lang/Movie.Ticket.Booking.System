const assert = require('node:assert/strict');
const test = require('node:test');
const Movie = require('../src/models/movie');
const Screening = require('../src/models/Screening');
const { releaseMovie } = require('../src/controllers/adminController');

test('releases a movie without requiring an upcoming screening', async () => {
  const originalFindById = Movie.findById;
  const originalCountDocuments = Screening.countDocuments;
  const movie = {
    status: 'comingSoon',
    releaseDate: null,
    save: async function save() {},
  };
  let response;

  Movie.findById = async () => movie;
  Screening.countDocuments = () => {
    throw new Error('Release should not query screenings');
  };

  try {
    await releaseMovie(
      { params: { id: 'movie-id' } },
      {
        json: (body) => {
          response = body;
        },
        status: () => {
          throw new Error('Release should succeed');
        },
      },
      (error) => {
        throw error;
      }
    );

    assert.equal(movie.status, 'nowShowing');
    assert.equal(response.message, 'Movie released');
    assert.equal(response.movie, movie);
  } finally {
    Movie.findById = originalFindById;
    Screening.countDocuments = originalCountDocuments;
  }
});
