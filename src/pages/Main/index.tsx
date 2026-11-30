import { ReactElement, useState } from "react";

import { useQuery as getQuery } from "@apollo/client";

import Paginator from "../../components/Paginator";
import Repos from "../../components/Repos";
import Search from "../../components/Search";
import SearchContext from "../../components/context";
import { getRepoByPages } from "../../utils/getRepoByPages";
import { MY_REPOS, GET_REPOS } from "./main.graphql";
import * as styles from "./main.module.css";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Main(): ReactElement {
  const dispatch = useDispatch();
  const lastRequest = sessionStorage.getItem("lastRequest") || "";
  const lastPage = sessionStorage.getItem("lastPage") || 1;

  //@ts-ignore
  const myList = useSelector((store) => store.myList);

  const [requestRepo, setRequestRepo] = useState<string>(lastRequest);
  const [currentPage, setPage] = useState<number>(Number(lastPage));

  const setPageRepo = (page: number): void => {
    sessionStorage.setItem("lastPage", String(page));
    setPage(page);
  };

  const setRequest = (currentRequest: string): void => {
    sessionStorage.setItem("lastRequest", currentRequest);
    setRequestRepo(currentRequest);
    setPageRepo(1);
  };

  // Без поискового запроса показываются репозитории пользователя из настроек.
  const { loading, error, data } = getQuery(
    requestRepo ? GET_REPOS : MY_REPOS,
    requestRepo
      ? { variables: { getQuery: `${requestRepo} sort:stars` } }
      : undefined
  );

  const pages =
    data && getRepoByPages(data.search.nodes, data.search.repositoryCount);

  useEffect(() => {
    if (pages) {
      dispatch({ type: "INIT_MY_LIST", payload: pages.repos });
    }
  }, [data]);

  if (error) {
    return (
      <h2 className={styles.h2_error}>
        {error.message}. Проверьте VITE_GRAPHQL_API_KEY в файле .env.
      </h2>
    );
  }

  return (
    <SearchContext.Provider value={{ requestRepo, setRequest }}>
      <Search />

      {loading ? (
        <h3 className={styles.h3}>Loading...</h3>
      ) : (
        <>
          <Repos repos={myList[currentPage - 1]} />
          {pages && pages.count > 1 && (
            <Paginator
              pages={pages.count}
              currentPage={currentPage}
              setPage={setPageRepo}
            />
          )}
        </>
      )}
    </SearchContext.Provider>
  );
}
