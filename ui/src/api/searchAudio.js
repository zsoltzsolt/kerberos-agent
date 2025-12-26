import axios from 'axios';

const SEARCH_API_URL = 'http://0.0.0.0:8000';

export default function doAudioSearch(query, topK = 10, onSuccess, onError) {
  axios
    .post(`${SEARCH_API_URL}/search/audio`, {
      query,
      top_k: topK,
    })
    .then((res) => {
      if (res.status !== 200) {
        throw new Error(res.data);
      }
      return res.data;
    })
    .then((data) => {
      if (onSuccess) {
        onSuccess(data);
      }
    })
    .catch((error) => {
      if (onError) {
        onError(error);
      }
    });
}
