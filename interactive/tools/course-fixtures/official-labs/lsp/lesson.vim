set nocompatible
set encoding=utf-8
set hidden number nowrap
set shortmess+=I
set signcolumn=yes
let s:materials = fnamemodify(expand('<sfile>:p'), ':h')
execute 'set runtimepath^=' . fnameescape(s:materials . '/vim-lsp')
filetype plugin indent on
syntax enable

let g:lsp_diagnostics_virtual_text_enabled = 0
let g:lsp_diagnostics_echo_cursor = 1
let g:lesson_lsp_root = getcwd()

augroup semester_language_server
  autocmd!
  autocmd User lsp_setup call lsp#register_server({
        \ 'name': 'offline-pylsp',
        \ 'cmd': ['python3', '-m', 'pylsp'],
        \ 'root_uri': {info -> lsp#utils#path_to_uri(g:lesson_lsp_root)},
        \ 'allowlist': ['python'],
        \ 'workspace_config': {'pylsp': {'plugins': {'pyflakes': {'enabled': v:true}}}},
        \ })
  autocmd FileType python nnoremap <buffer> gd :LspDefinition<CR>
  autocmd FileType python nnoremap <buffer> K :LspHover<CR>
augroup END
