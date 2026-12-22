#!/usr/bin/env python3
"""Restaura uma copia do app Britland (versao 2) num projeto Supabase NOVO e vazio.

  pip install psycopg2-binary
  set DESTINO=postgresql://postgres:...@db.<projeto novo>.supabase.co:5432/postgres   (nunca o projeto atual)
  python restaurar_backup.py semana-1.json.gz

Usuarios: com SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY do projeto novo no ambiente, sao criados pela API com o mesmo id
(cada aluno define a senha por e-mail). Sem isso, entram direto em auth.users (serve para ensaio).
"""
import gzip, json, os, sys, urllib.request
import psycopg2
ATUAL = "isrvmwebubjcvzxkorpf"

def main():
    dsn, arq = os.environ.get("DESTINO", ""), sys.argv[1]
    if not dsn or ATUAL in dsn or ATUAL in os.environ.get("SUPABASE_URL", ""): sys.exit("DESTINO vazio ou apontando para o projeto atual. Nada foi feito.")
    b = json.loads((gzip.open if arq.endswith(".gz") else open)(arq, "rb").read())
    if b.get("versao") != 2: sys.exit("Esta copia e de um formato antigo (antes de 22/12/2026).")
    con = psycopg2.connect(dsn); con.autocommit = True; cur = con.cursor()
    cur.execute("select count(*) from pg_class where relkind='r' and relnamespace='public'::regnamespace")
    if cur.fetchone()[0]: sys.exit("O banco de destino nao esta vazio. Nada foi feito.")
    cur.execute("set check_function_bodies=off")
    erros = []
    if con.server_version < 170000:  # a permissao MAINTAIN so existe do Postgres 17 em diante (ensaio em versao antiga)
        b["restaurar"] = [[f, n, c.replace(", MAINTAIN", "").replace("MAINTAIN, ", "")] if f == "permissoes" else [f, n, c] for f, n, c in b["restaurar"]]

    def fase(*nomes):
        """Repete os comandos que falharam enquanto houver avanco (uma visao pode depender de uma funcao e vice-versa)."""
        fila = [x for x in b["restaurar"] if x[0] in nomes]; total = len(fila)
        while fila:
            sobra = []
            for f, n, c in fila:
                try: cur.execute(c)
                except psycopg2.Error as e: sobra.append((f, n, c, str(e).split("\n")[0]))
            if len(sobra) == len(fila): erros.extend(sobra); break
            fila = [x[:3] for x in sobra]
        print(f"{' + '.join(nomes)}: {total - len([e for e in erros if e[0] in nomes])} de {total}")

    fase("extensoes"); fase("esquemas"); fase("sequencias"); fase("tabelas"); fase("funcoes", "visoes"); fase("padroes", "donos")
    url, key = os.environ.get("SUPABASE_URL"), os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    for u in b["usuarios"]:
        if url and key:
            d = json.dumps({"id": u["id"], "email": u["email"], "email_confirm": bool(u["email_confirmed_at"]), "user_metadata": u["raw_user_meta_data"] or {}}).encode()
            urllib.request.urlopen(urllib.request.Request(url + "/auth/v1/admin/users", d, {"apikey": key, "authorization": "Bearer " + key, "content-type": "application/json"})).read()
        else: cur.execute("insert into auth.users(id,email,created_at,email_confirmed_at,raw_user_meta_data) values (%s,%s,%s,%s,%s)", (u["id"], u["email"], u["created_at"], u["email_confirmed_at"], json.dumps(u["raw_user_meta_data"])))
    print("usuarios:", len(b["usuarios"]))
    n = 0
    for tab, linhas in b["dados"].items():
        if not linhas: continue
        s, t = tab.split(".", 1); q = lambda x: '"' + x.replace('"', '""') + '"'; cols = ",".join(q(c) for c in linhas[0]); fq = q(s) + "." + q(t)
        try: cur.execute(f"insert into {fq} ({cols}) overriding system value select {cols} from json_populate_recordset(null::{fq}, %s::json)", (json.dumps(linhas, ensure_ascii=False),)); n += cur.rowcount
        except psycopg2.Error as e: erros.append(("dados", tab, "", str(e).split("\n")[0]))
    print(f"dados: {n} de {b['registros']} registros")
    for f in ("restricoes", "indices", "gatilhos", "protecao", "pastas", "politicas"): fase(f)
    # a ordem importa: primeiro tira tudo, depois devolve
    fase("permissoes"); fase("numeracao")
    if "--tarefas" in sys.argv: fase("tarefas")
    else: print("tarefas: nao criadas. Rode de novo a fase com --tarefas so depois de publicar as funcoes e trocar [chave].")
    for e in erros: print("ERRO", e[0], e[1], "->", e[3])
    print("FIM", "sem erros" if not erros else f"com {len(erros)} erro(s)")
    return 1 if erros else 0
if __name__ == "__main__": sys.exit(main())
