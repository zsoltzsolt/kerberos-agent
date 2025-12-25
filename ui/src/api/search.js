import axios from 'axios';

const SEARCH_API_URL = 'http://0.0.0.0:8000';

export default function doSearch(
  query,
  topK = 10,
  strategy = 'top_k_mean',
  onSuccess,
  onError
) {
  axios
    .post(`${SEARCH_API_URL}/search`, {
      query,
      top_k: topK,
      strategy,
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
