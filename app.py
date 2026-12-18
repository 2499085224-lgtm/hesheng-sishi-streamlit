import streamlit as st

st.set_page_config(
    page_title="禾生四时",
    layout="wide",
    initial_sidebar_state="collapsed",
)

st.markdown(
    """
    <style>
      [data-testid="stHeader"],
      [data-testid="stToolbar"],
      [data-testid="stDecoration"],
      [data-testid="stStatusWidget"],
      [data-testid="stAppDeployButton"],
      #MainMenu,
      footer {
        display: none !important;
      }

      html, body, [data-testid="stAppViewContainer"], .stApp {
        background: #f6f0e4;
      }

      [data-testid="stAppViewBlockContainer"],
      [data-testid="stMainBlockContainer"],
      .block-container {
        max-width: 100% !important;
        padding: 0 !important;
        margin: 0 !important;
      }

      [data-testid="stVerticalBlock"],
      [data-testid="stVerticalBlockBorderWrapper"],
      [data-testid="stElementContainer"],
      [data-testid="stMarkdownContainer"] {
        gap: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
      }

      iframe {
        display: block;
        width: 100%;
        border: 0;
      }

      .hesheng-hint {
        box-sizing: border-box;
        padding: 5px 8px 3px;
        color: #6b5a45;
        font-family: "Songti SC", "Noto Serif SC", "SimSun", serif;
        font-size: 12px;
        line-height: 1.4;
        text-align: center;
        background: #f6f0e4;
      }
    </style>
    <div class="hesheng-hint">首次点击画面解锁声音</div>
    """,
    unsafe_allow_html=True,
)

st.components.v1.iframe("/app/static/index.html", height=740)
